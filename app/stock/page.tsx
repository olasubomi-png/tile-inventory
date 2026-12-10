"use client";

import { useEffect, useState } from "react";
import type { TileDesign } from "@/lib/types";

export default function StockPage() {
  const [designs, setDesigns] = useState<TileDesign[]>([]);
  const [designId, setDesignId] = useState("");
  const [restockQty, setRestockQty] = useState(1);
  const [adjustQty, setAdjustQty] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reload() {
    const d = await fetch("/api/designs").then((r) => r.json());
    setDesigns(d.designs || []);
    if (!designId && d.designs?.[0]) {
      setDesignId(d.designs[0].id);
      setAdjustQty(d.designs[0].cartonsInStock);
    }
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = designs.find((d) => d.id === designId);

  useEffect(() => {
    if (selected) setAdjustQty(selected.cartonsInStock);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function onRestock(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const res = await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "restock",
        designId,
        cartons: Number(restockQty),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Restock failed");
      return;
    }
    setMessage(`Restocked ${restockQty} carton(s).`);
    setRestockQty(1);
    await reload();
  }

  async function onAdjust(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const res = await fetch("/api/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "adjust",
        designId,
        newCartonQty: Number(adjustQty),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Adjustment failed");
      return;
    }
    setMessage(`Stock set to ${adjustQty} carton(s).`);
    await reload();
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">
          Restock / adjust
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          All changes are saved to PostgreSQL with stock movement history.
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
          <h3 className="text-lg font-semibold">Restock</h3>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Design</span>
            <select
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
            <span className="mb-1 block font-medium">Cartons to add</span>
            <input
              type="number"
              min={1}
              value={restockQty}
              onChange={(e) => setRestockQty(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Restock
          </button>
        </form>
        <form
          onSubmit={onAdjust}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="text-lg font-semibold">Manual adjustment</h3>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Design</span>
            <select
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
            <span className="mb-1 block font-medium">New carton quantity</span>
            <input
              type="number"
              min={0}
              value={adjustQty}
              onChange={(e) => setAdjustQty(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium"
          >
            Set stock
          </button>
        </form>
      </div>
    </div>
  );
}
