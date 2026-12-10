export const TILE_SIZES = [
  "25x40",
  "40x40",
  "30x60",
  "60x60",
  "60x120",
] as const;

export type TileSize = (typeof TILE_SIZES)[number];

export type AdminRole = "owner" | "assistant";

export type AdminUser = {
  id: string;
  username: string;
  role: AdminRole;
};

export type TileDesign = {
  id: string;
  designCode: string;
  size: TileSize;
  cartonsInStock: number;
  lowStockThreshold: number;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SaleRecord = {
  id: string;
  designId: string;
  designCode: string;
  size: TileSize;
  cartonsSold: number;
  recordedByUsername: string;
  soldAt: string;
};

export type StockMovement = {
  id: string;
  designId: string | null;
  designCode: string;
  size: string;
  deltaCartons: number;
  movementType: string;
  note: string | null;
  recordedByUsername: string;
  createdAt: string;
};

export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function isTileSize(v: string): v is TileSize {
  return (TILE_SIZES as readonly string[]).includes(v);
}
