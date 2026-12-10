/** Core domain types for carton-based tile inventory (no pricing). */

export const TILE_SIZES = [
  "25x40",
  "40x40",
  "30x60",
  "60x60",
  "60x120",
] as const;

export type TileSize = (typeof TILE_SIZES)[number];

export const ADMIN_NAMES = ["Owner", "Assistant"] as const;
export type AdminName = (typeof ADMIN_NAMES)[number];

export type TileDesign = {
  id: string;
  designCode: string;
  size: TileSize;
  cartonsInStock: number;
  lowStockThreshold: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type SaleRecord = {
  id: string;
  designId: string;
  designCode: string;
  size: TileSize;
  cartonsSold: number;
  recordedBy: AdminName;
  soldAt: string;
};

export const DEFAULT_LOW_STOCK_THRESHOLD = 10;
