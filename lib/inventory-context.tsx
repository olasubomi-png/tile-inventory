"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SAMPLE_DESIGNS, SAMPLE_SALES } from "./sample-data";
import {
  ADMIN_NAMES,
  DEFAULT_LOW_STOCK_THRESHOLD,
  type AdminName,
  type SaleRecord,
  type TileDesign,
  type TileSize,
} from "./types";

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

type InventoryContextValue = {
  designs: TileDesign[];
  sales: SaleRecord[];
  currentAdmin: AdminName;
  setCurrentAdmin: (admin: AdminName) => void;
  admins: readonly AdminName[];
  lowStockDesigns: TileDesign[];
  totalDesigns: number;
  totalCartons: number;
  addDesign: (input: {
    designCode: string;
    size: TileSize;
    cartonsInStock: number;
    notes?: string;
    lowStockThreshold?: number;
  }) => { ok: true } | { ok: false; error: string };
  updateDesign: (
    id: string,
    input: {
      designCode: string;
      size: TileSize;
      notes?: string;
      lowStockThreshold?: number;
    }
  ) => { ok: true } | { ok: false; error: string };
  deleteDesign: (id: string) => { ok: true } | { ok: false; error: string };
  recordSale: (input: {
    designId: string;
    cartonsSold: number;
  }) => { ok: true } | { ok: false; error: string };
  restock: (input: {
    designId: string;
    cartons: number;
    note?: string;
  }) => { ok: true } | { ok: false; error: string };
  adjustStock: (input: {
    designId: string;
    newCartonQty: number;
    note?: string;
  }) => { ok: true } | { ok: false; error: string };
  searchDesigns: (query: string) => TileDesign[];
};

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [designs, setDesigns] = useState<TileDesign[]>(SAMPLE_DESIGNS);
  const [sales, setSales] = useState<SaleRecord[]>(SAMPLE_SALES);
  const [currentAdmin, setCurrentAdmin] = useState<AdminName>("Owner");

  const totalDesigns = designs.length;
  const totalCartons = designs.reduce((sum, d) => sum + d.cartonsInStock, 0);
  const lowStockDesigns = useMemo(
    () =>
      designs
        .filter((d) => d.cartonsInStock <= d.lowStockThreshold)
        .sort((a, b) => a.cartonsInStock - b.cartonsInStock),
    [designs]
  );

  const addDesign: InventoryContextValue["addDesign"] = useCallback(
    (input) => {
      const code = input.designCode.trim().toUpperCase();
      if (!code) return { ok: false, error: "Design code is required." };
      if (input.cartonsInStock < 0 || !Number.isInteger(input.cartonsInStock)) {
        return { ok: false, error: "Carton quantity must be a whole number ≥ 0." };
      }
      if (designs.some((d) => d.designCode.toUpperCase() === code)) {
        return { ok: false, error: `Design code ${code} already exists.` };
      }
      const now = new Date().toISOString();
      setDesigns((prev) => [
        ...prev,
        {
          id: uid("d"),
          designCode: code,
          size: input.size,
          cartonsInStock: input.cartonsInStock,
          lowStockThreshold:
            input.lowStockThreshold ?? DEFAULT_LOW_STOCK_THRESHOLD,
          notes: input.notes?.trim() || undefined,
          createdAt: now,
          updatedAt: now,
        },
      ]);
      return { ok: true };
    },
    [designs]
  );

  const updateDesign: InventoryContextValue["updateDesign"] = useCallback(
    (id, input) => {
      const code = input.designCode.trim().toUpperCase();
      if (!code) return { ok: false, error: "Design code is required." };
      if (
        designs.some((d) => d.id !== id && d.designCode.toUpperCase() === code)
      ) {
        return { ok: false, error: `Design code ${code} already exists.` };
      }
      setDesigns((prev) =>
        prev.map((d) =>
          d.id === id
            ? {
                ...d,
                designCode: code,
                size: input.size,
                notes: input.notes?.trim() || undefined,
                lowStockThreshold:
                  input.lowStockThreshold ?? d.lowStockThreshold,
                updatedAt: new Date().toISOString(),
              }
            : d
        )
      );
      return { ok: true };
    },
    [designs]
  );

  const deleteDesign: InventoryContextValue["deleteDesign"] = useCallback(
    (id) => {
      if (!designs.some((d) => d.id === id)) {
        return { ok: false, error: "Design not found." };
      }
      setDesigns((prev) => prev.filter((d) => d.id !== id));
      return { ok: true };
    },
    [designs]
  );

  const recordSale: InventoryContextValue["recordSale"] = useCallback(
    (input) => {
      if (!Number.isInteger(input.cartonsSold) || input.cartonsSold <= 0) {
        return { ok: false, error: "Cartons sold must be a whole number ≥ 1." };
      }
      const design = designs.find((d) => d.id === input.designId);
      if (!design) return { ok: false, error: "Design not found." };
      if (design.cartonsInStock < input.cartonsSold) {
        return {
          ok: false,
          error: `Insufficient stock. Only ${design.cartonsInStock} carton(s) available for ${design.designCode}.`,
        };
      }
      const now = new Date().toISOString();
      setDesigns((prev) =>
        prev.map((d) =>
          d.id === input.designId
            ? {
                ...d,
                cartonsInStock: d.cartonsInStock - input.cartonsSold,
                updatedAt: now,
              }
            : d
        )
      );
      setSales((prev) => [
        {
          id: uid("s"),
          designId: design.id,
          designCode: design.designCode,
          size: design.size,
          cartonsSold: input.cartonsSold,
          recordedBy: currentAdmin,
          soldAt: now,
        },
        ...prev,
      ]);
      return { ok: true };
    },
    [designs, currentAdmin]
  );

  const restock: InventoryContextValue["restock"] = useCallback(
    (input) => {
      if (!Number.isInteger(input.cartons) || input.cartons <= 0) {
        return {
          ok: false,
          error: "Restock quantity must be a whole number ≥ 1.",
        };
      }
      if (!designs.some((d) => d.id === input.designId)) {
        return { ok: false, error: "Design not found." };
      }
      setDesigns((prev) =>
        prev.map((d) =>
          d.id === input.designId
            ? {
                ...d,
                cartonsInStock: d.cartonsInStock + input.cartons,
                updatedAt: new Date().toISOString(),
              }
            : d
        )
      );
      return { ok: true };
    },
    [designs]
  );

  const adjustStock: InventoryContextValue["adjustStock"] = useCallback(
    (input) => {
      if (!Number.isInteger(input.newCartonQty) || input.newCartonQty < 0) {
        return {
          ok: false,
          error: "Stock must be a whole number ≥ 0 cartons.",
        };
      }
      if (!designs.some((d) => d.id === input.designId)) {
        return { ok: false, error: "Design not found." };
      }
      setDesigns((prev) =>
        prev.map((d) =>
          d.id === input.designId
            ? {
                ...d,
                cartonsInStock: input.newCartonQty,
                updatedAt: new Date().toISOString(),
              }
            : d
        )
      );
      return { ok: true };
    },
    [designs]
  );

  const searchDesigns = useCallback(
    (query: string) => {
      const q = query.trim().toUpperCase();
      if (!q) return designs;
      return designs.filter((d) => d.designCode.toUpperCase().includes(q));
    },
    [designs]
  );

  const value: InventoryContextValue = {
    designs,
    sales,
    currentAdmin,
    setCurrentAdmin,
    admins: ADMIN_NAMES,
    lowStockDesigns,
    totalDesigns,
    totalCartons,
    addDesign,
    updateDesign,
    deleteDesign,
    recordSale,
    restock,
    adjustStock,
    searchDesigns,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error("useInventory must be used within InventoryProvider");
  }
  return ctx;
}
