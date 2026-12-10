import { NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth/session";
import { query } from "@/lib/db";
import type { TileSize } from "@/lib/types";


export async function GET() {
  try {
    await requireAdmin();

    const totals = await query<{ designs: number; cartons: number }>(
      `SELECT
         COUNT(*)::int AS designs,
         COALESCE(SUM(cartons_in_stock), 0)::int AS cartons
       FROM tile_designs`
    );

    const low = await query(
      `SELECT id, design_code, size, cartons_in_stock, low_stock_threshold
       FROM tile_designs
       WHERE cartons_in_stock <= low_stock_threshold
       ORDER BY cartons_in_stock ASC
       LIMIT 20`
    );

    const recentSales = await query(
      `SELECT id, design_code, size, cartons_sold, recorded_by_username, sold_at
       FROM sales
       ORDER BY sold_at DESC
       LIMIT 8`
    );

    const recentMovements = await query(
      `SELECT id, design_code, size, delta_cartons, movement_type,
              recorded_by_username, created_at
       FROM stock_movements
       ORDER BY created_at DESC
       LIMIT 8`
    );

    return NextResponse.json({
      totalDesigns: totals.rows[0]?.designs ?? 0,
      totalCartons: totals.rows[0]?.cartons ?? 0,
      lowStockDesigns: low.rows.map((r) => ({
        id: String(r.id),
        designCode: String(r.design_code),
        size: String(r.size) as TileSize,
        cartonsInStock: Number(r.cartons_in_stock),
        lowStockThreshold: Number(r.low_stock_threshold),
      })),
      recentSales: recentSales.rows.map((r) => ({
        id: String(r.id),
        designCode: String(r.design_code),
        size: String(r.size),
        cartonsSold: Number(r.cartons_sold),
        recordedByUsername: String(r.recorded_by_username),
        soldAt: new Date(String(r.sold_at)).toISOString(),
      })),
      recentMovements: recentMovements.rows.map((r) => ({
        id: String(r.id),
        designCode: String(r.design_code),
        size: String(r.size),
        deltaCartons: Number(r.delta_cartons),
        movementType: String(r.movement_type),
        recordedByUsername: String(r.recorded_by_username),
        createdAt: new Date(String(r.created_at)).toISOString(),
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Dashboard unavailable" }, { status: 500 });
  }
}
