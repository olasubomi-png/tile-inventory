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

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: Ctx) {
  try {
    const admin = await requireAdmin();
    if (!canManageDesigns(admin.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const designCode = String(body.designCode || "").trim().toUpperCase();
    const size = String(body.size || "");
    const threshold = Number(body.lowStockThreshold ?? 10);
    const notes = body.notes != null ? String(body.notes).trim() : null;

    if (!designCode) {
      return NextResponse.json({ error: "Design code is required." }, { status: 400 });
    }
    if (!isTileSize(size)) {
      return NextResponse.json({ error: "Invalid tile size." }, { status: 400 });
    }

    const res = await query(
      `UPDATE tile_designs
       SET design_code = $2,
           size = $3,
           low_stock_threshold = $4,
           notes = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id, designCode, size, threshold, notes]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Design not found." }, { status: 404 });
    }
    return NextResponse.json({ design: mapDesign(res.rows[0]) });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update design" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: Ctx) {
  try {
    const admin = await requireAdmin();
    if (!canDeleteDesigns(admin.role)) {
      return NextResponse.json(
        { error: "Only the owner can delete designs." },
        { status: 403 }
      );
    }
    const { id } = await context.params;

    await withTransaction(async (client) => {
      const existing = await client.query(
        `SELECT * FROM tile_designs WHERE id = $1 FOR UPDATE`,
        [id]
      );
      const row = existing.rows[0];
      if (!row) throw new Error("NOT_FOUND");

      await client.query(
        `INSERT INTO stock_movements
           (design_id, design_code, size, delta_cartons, movement_type, note,
            recorded_by_admin_id, recorded_by_username)
         VALUES ($1, $2, $3, $4, 'delete', 'Design deleted', $5, $6)`,
        [
          row.id,
          row.design_code,
          row.size,
          -Number(row.cartons_in_stock),
          admin.id,
          admin.username,
        ]
      );
      await client.query(`DELETE FROM tile_designs WHERE id = $1`, [id]);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Design not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete design" }, { status: 500 });
  }
}
