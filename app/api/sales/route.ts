import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth/session";
import { canRecordSales } from "@/lib/auth/permissions";
import { query, withTransaction } from "@/lib/db";
import type { TileSize } from "@/lib/types";


export async function GET() {
  try {
    await requireAdmin();
    const res = await query(
      `SELECT id, design_id, design_code, size, cartons_sold,
              recorded_by_username, sold_at
       FROM sales
       ORDER BY sold_at DESC
       LIMIT 200`
    );
    return NextResponse.json({
      sales: res.rows.map((r) => ({
        id: String(r.id),
        designId: String(r.design_id),
        designCode: String(r.design_code),
        size: String(r.size) as TileSize,
        cartonsSold: Number(r.cartons_sold),
        recordedByUsername: String(r.recorded_by_username),
        soldAt: new Date(String(r.sold_at)).toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load sales" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!canRecordSales(admin.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const designId = String(body.designId || "");
    const cartonsSold = Number(body.cartonsSold);

    if (!designId) {
      return NextResponse.json({ error: "Design is required." }, { status: 400 });
    }
    if (!Number.isInteger(cartonsSold) || cartonsSold <= 0) {
      return NextResponse.json(
        { error: "Cartons sold must be a whole number ≥ 1." },
        { status: 400 }
      );
    }

    const sale = await withTransaction(async (client) => {
      const locked = await client.query(
        `SELECT * FROM tile_designs WHERE id = $1 FOR UPDATE`,
        [designId]
      );
      const design = locked.rows[0];
      if (!design) throw new Error("NOT_FOUND");
      const available = Number(design.cartons_in_stock);
      if (available < cartonsSold) {
        throw new Error(`INSUFFICIENT:${available}`);
      }

      await client.query(
        `UPDATE tile_designs
         SET cartons_in_stock = cartons_in_stock - $2, updated_at = NOW()
         WHERE id = $1`,
        [designId, cartonsSold]
      );

      const inserted = await client.query(
        `INSERT INTO sales
           (design_id, design_code, size, cartons_sold,
            recorded_by_admin_id, recorded_by_username)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          design.id,
          design.design_code,
          design.size,
          cartonsSold,
          admin.id,
          admin.username,
        ]
      );

      await client.query(
        `INSERT INTO stock_movements
           (design_id, design_code, size, delta_cartons, movement_type, note,
            recorded_by_admin_id, recorded_by_username)
         VALUES ($1, $2, $3, $4, 'sale', NULL, $5, $6)`,
        [
          design.id,
          design.design_code,
          design.size,
          -cartonsSold,
          admin.id,
          admin.username,
        ]
      );

      return inserted.rows[0];
    });

    return NextResponse.json(
      {
        sale: {
          id: String(sale.id),
          designId: String(sale.design_id),
          designCode: String(sale.design_code),
          size: String(sale.size),
          cartonsSold: Number(sale.cartons_sold),
          recordedByUsername: String(sale.recorded_by_username),
          soldAt: new Date(String(sale.sold_at)).toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof Error) {
      if (err.message === "NOT_FOUND") {
        return NextResponse.json({ error: "Design not found." }, { status: 404 });
      }
      if (err.message.startsWith("INSUFFICIENT:")) {
        const avail = err.message.split(":")[1];
        return NextResponse.json(
          {
            error: `Insufficient stock. Only ${avail} carton(s) available.`,
          },
          { status: 409 }
        );
      }
    }
    return NextResponse.json({ error: "Failed to record sale" }, { status: 500 });
  }
}
