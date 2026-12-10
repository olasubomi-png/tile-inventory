import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth/session";
import { canDeleteDesigns, canManageDesigns } from "@/lib/auth/permissions";
import { query, withTransaction } from "@/lib/db";
import { isTileSize, type TileSize } from "@/lib/types";


function mapDesign(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    designCode: String(row.design_code),
    size: String(row.size) as TileSize,
    cartonsInStock: Number(row.cartons_in_stock),
    lowStockThreshold: Number(row.low_stock_threshold),
    notes: row.notes ? String(row.notes) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const q = req.nextUrl.searchParams.get("q")?.trim().toUpperCase() || "";
    const res = q
      ? await query(
          `SELECT * FROM tile_designs
           WHERE UPPER(design_code) LIKE $1
           ORDER BY design_code ASC`,
          [`%${q}%`]
        )
      : await query(`SELECT * FROM tile_designs ORDER BY design_code ASC`);
    return NextResponse.json({ designs: res.rows.map(mapDesign) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load designs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!canManageDesigns(admin.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const designCode = String(body.designCode || "").trim().toUpperCase();
    const size = String(body.size || "");
    const cartons = Number(body.cartonsInStock);
    const threshold = Number(body.lowStockThreshold ?? 10);
    const notes = body.notes ? String(body.notes).trim() : null;

    if (!designCode) {
      return NextResponse.json({ error: "Design code is required." }, { status: 400 });
    }
    if (!isTileSize(size)) {
      return NextResponse.json({ error: "Invalid tile size." }, { status: 400 });
    }
    if (!Number.isInteger(cartons) || cartons < 0) {
      return NextResponse.json(
        { error: "Cartons must be a whole number ≥ 0." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(threshold) || threshold < 0) {
      return NextResponse.json(
        { error: "Low-stock threshold must be a whole number ≥ 0." },
        { status: 400 }
      );
    }

    const design = await withTransaction(async (client) => {
      const inserted = await client.query(
        `INSERT INTO tile_designs
           (design_code, size, cartons_in_stock, low_stock_threshold, notes)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [designCode, size, cartons, threshold, notes]
      );
      const row = inserted.rows[0];
      await client.query(
        `INSERT INTO stock_movements
           (design_id, design_code, size, delta_cartons, movement_type, note,
            recorded_by_admin_id, recorded_by_username)
         VALUES ($1, $2, $3, $4, 'create', $5, $6, $7)`,
        [
          row.id,
          designCode,
          size,
          cartons,
          notes,
          admin.id,
          admin.username,
        ]
      );
      return row;
    });

    return NextResponse.json({ design: mapDesign(design) }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return NextResponse.json(
        { error: "Design code already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create design" }, { status: 500 });
  }
}
