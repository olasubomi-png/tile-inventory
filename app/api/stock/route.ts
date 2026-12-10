import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth/session";
import { canAdjustStock } from "@/lib/auth/permissions";
import { query, withTransaction } from "@/lib/db";


export async function GET() {
  try {
    await requireAdmin();
    const res = await query(
      `SELECT id, design_id, design_code, size, delta_cartons, movement_type,
              note, recorded_by_username, created_at
       FROM stock_movements
       ORDER BY created_at DESC
       LIMIT 100`
    );
    return NextResponse.json({
      movements: res.rows.map((r) => ({
        id: String(r.id),
        designId: r.design_id ? String(r.design_id) : null,
        designCode: String(r.design_code),
        size: String(r.size),
        deltaCartons: Number(r.delta_cartons),
        movementType: String(r.movement_type),
        note: r.note ? String(r.note) : null,
        recordedByUsername: String(r.recorded_by_username),
        createdAt: new Date(String(r.created_at)).toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load movements" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!canAdjustStock(admin.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const designId = String(body.designId || "");
    const action = String(body.action || ""); // restock | adjust
    const note = body.note ? String(body.note).trim() : null;

    if (!designId) {
      return NextResponse.json({ error: "Design is required." }, { status: 400 });
    }

    await withTransaction(async (client) => {
      const locked = await client.query(
        `SELECT * FROM tile_designs WHERE id = $1 FOR UPDATE`,
        [designId]
      );
      const design = locked.rows[0];
      if (!design) throw new Error("NOT_FOUND");

      let delta = 0;
      let movementType: "restock" | "manual_adjustment" = "restock";

      if (action === "restock") {
        const cartons = Number(body.cartons);
        if (!Number.isInteger(cartons) || cartons <= 0) {
          throw new Error("INVALID_RESTOCK");
        }
        delta = cartons;
        movementType = "restock";
        await client.query(
          `UPDATE tile_designs
           SET cartons_in_stock = cartons_in_stock + $2, updated_at = NOW()
           WHERE id = $1`,
          [designId, cartons]
        );
      } else if (action === "adjust") {
        const newQty = Number(body.newCartonQty);
        if (!Number.isInteger(newQty) || newQty < 0) {
          throw new Error("INVALID_ADJUST");
        }
        delta = newQty - Number(design.cartons_in_stock);
        movementType = "manual_adjustment";
        await client.query(
          `UPDATE tile_designs
           SET cartons_in_stock = $2, updated_at = NOW()
           WHERE id = $1`,
          [designId, newQty]
        );
      } else {
        throw new Error("INVALID_ACTION");
      }

      await client.query(
        `INSERT INTO stock_movements
           (design_id, design_code, size, delta_cartons, movement_type, note,
            recorded_by_admin_id, recorded_by_username)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          design.id,
          design.design_code,
          design.size,
          delta,
          movementType,
          note,
          admin.id,
          admin.username,
        ]
      );
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof Error) {
      if (err.message === "NOT_FOUND") {
        return NextResponse.json({ error: "Design not found." }, { status: 404 });
      }
      if (err.message === "INVALID_RESTOCK") {
        return NextResponse.json(
          { error: "Restock quantity must be a whole number ≥ 1." },
          { status: 400 }
        );
      }
      if (err.message === "INVALID_ADJUST") {
        return NextResponse.json(
          { error: "Stock must be a whole number ≥ 0 cartons." },
          { status: 400 }
        );
      }
      if (err.message === "INVALID_ACTION") {
        return NextResponse.json({ error: "Invalid stock action." }, { status: 400 });
      }
    }
    return NextResponse.json({ error: "Stock update failed" }, { status: 500 });
  }
}
