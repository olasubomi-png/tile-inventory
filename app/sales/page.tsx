"use client";

import { useEffect, useState } from "react";
import { useInventory } from "@/lib/inventory-context";

export default function SalesPage() {
  const { designs, recordSale, currentAdmin } = useInventory();
  const [designId, setDesignId] = useState("");
  const [cartons, setCartons] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!designId && designs[0]) setDesignId(designs[0].id);
  }, [designs, designId]);

  const selected = designs.find((d) => d.id === designId);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const result = recordSale({
      designId,
      cartonsSold: Number(cartons),
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(
      `Sale recorded by ${currentAdmin}. Stock reduced for ${selected?.designCode}.`
    );
    setCartons(1);
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Record sale</h2>
        <p className="mt-1 text-sm text-slate-500">
          Selling cartons deducts stock automatically. No prices or payments are
          tracked.
        </p>
      </header>

      {(message || error) && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            error
              ? "border border-red-200 bg-red-50 text-red-800"
              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {error ?? message}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-700">Design</span>
          <select
            required
            value={designId}
            onChange={(e) => setDesignId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            {designs.map((d) => (
              <option key={d.id} value={d.id}>
                {d.designCode} ({d.size}) — {d.cartonsInStock} cartons
              </option>
            ))}
          </select>
        </label>

        {selected && (
          <p className="text-sm text-slate-600">
            Available:{" "}
            <strong>
              {selected.cartonsInStock} carton
              {selected.cartonsInStock === 1 ? "" : "s"}
            </strong>
          </p>
        )}

        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-700">
            Cartons sold
          </span>
          <input
            type="number"
            min={1}
            step={1}
            required
            value={cartons}
            onChange={(e) => setCartons(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <p className="text-xs text-slate-500">
          Recorded as: <strong>{currentAdmin}</strong> (demo selector in
          sidebar)
        </p>

        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Record sale
        </button>
      </form>
    </div>
  );
}
