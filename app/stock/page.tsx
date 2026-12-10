"use client";

import { useEffect, useState } from "react";
import { useInventory } from "@/lib/inventory-context";

export default function StockPage() {
  const { designs, restock, adjustStock } = useInventory();
  const [designId, setDesignId] = useState("");
  const [restockQty, setRestockQty] = useState(1);
  const [adjustQty, setAdjustQty] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!designId && designs[0]) {
      setDesignId(designs[0].id);
      setAdjustQty(designs[0].cartonsInStock);
    }
  }, [designs, designId]);

  const selected = designs.find((d) => d.id === designId);

  useEffect(() => {
    if (selected) setAdjustQty(selected.cartonsInStock);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function onRestock(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const result = restock({ designId, cartons: Number(restockQty) });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(`Restocked ${restockQty} carton(s) for ${selected?.designCode}.`);
    setRestockQty(1);
  }

  function onAdjust(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const result = adjustStock({
      designId,
      newCartonQty: Number(adjustQty),
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(
      `Manual adjustment set ${selected?.designCode} to ${adjustQty} carton(s).`
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">
          Restock / adjust
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Increase stock by restocking, or set an exact carton count with a
          manual adjustment.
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

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={onRestock}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="text-lg font-semibold">Restock (add cartons)</h3>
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
                  {d.designCode} — {d.cartonsInStock} cartons
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Cartons to add
            </span>
            <input
              type="number"
              min={1}
              step={1}
              required
              value={restockQty}
              onChange={(e) => setRestockQty(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Restock
          </button>
        </form>

        <form
          onSubmit={onAdjust}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="text-lg font-semibold">Manual stock adjustment</h3>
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
                  {d.designCode} — {d.cartonsInStock} cartons
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              New carton quantity
            </span>
            <input
              type="number"
              min={0}
              step={1}
              required
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Set stock
          </button>
        </form>
      </div>
    </div>
  );
}
