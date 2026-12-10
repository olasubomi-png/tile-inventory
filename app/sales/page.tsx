"use client";

import { useEffect, useState } from "react";
import type { TileDesign } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";

export default function SalesPage() {
  const { admin } = useAuth();
  const [designs, setDesigns] = useState<TileDesign[]>([]);
  const [designId, setDesignId] = useState("");
  const [cartons, setCartons] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/designs")
      .then((r) => r.json())
      .then((d) => {
        setDesigns(d.designs || []);
        if (d.designs?.[0]) setDesignId(d.designs[0].id);
      })
      .catch(() => setError("Failed to load designs"));
  }, []);

  const selected = designs.find((d) => d.id === designId);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ designId, cartonsSold: Number(cartons) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sale failed");
      setMessage(
        `Sale recorded by ${admin?.username}. Stock reduced for ${selected?.designCode}.`
      );
      setCartons(1);
      const refreshed = await fetch("/api/designs").then((r) => r.json());
      setDesigns(refreshed.designs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Record sale</h2>
        <p className="mt-1 text-sm text-slate-500">
          Selling cartons deducts stock in a database transaction. Overselling
          is blocked. No prices are recorded.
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
            Available: <strong>{selected.cartonsInStock}</strong> cartons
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
        <button
          type="submit"
          disabled={busy || designs.length === 0}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {busy ? "Saving…" : "Record sale"}
        </button>
      </form>
    </div>
  );
}
