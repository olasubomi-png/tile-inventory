"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { TILE_SIZES, type TileDesign, type TileSize } from "@/lib/types";

const emptyForm = {
  designCode: "",
  size: "60x60" as TileSize,
  cartonsInStock: 0,
  notes: "",
  lowStockThreshold: 10,
};

export default function DesignsPage() {
  const { admin } = useAuth();
  const [rows, setRows] = useState<TileDesign[]>([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<TileDesign | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const url = q ? `/api/designs?q=${encodeURIComponent(q)}` : "/api/designs";
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setRows(data.designs);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      if (editing) {
        const res = await fetch(`/api/designs/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            designCode: form.designCode,
            size: form.size,
            notes: form.notes,
            lowStockThreshold: form.lowStockThreshold,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        setMessage(`Updated ${form.designCode.toUpperCase()}.`);
      } else {
        const res = await fetch("/api/designs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            designCode: form.designCode,
            size: form.size,
            cartonsInStock: Number(form.cartonsInStock),
            notes: form.notes,
            lowStockThreshold: Number(form.lowStockThreshold),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Create failed");
        setMessage(`Added ${form.designCode.toUpperCase()}.`);
      }
      resetForm();
      await load(query);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }

  function startEdit(d: TileDesign) {
    setEditing(d);
    setForm({
      designCode: d.designCode,
      size: d.size,
      cartonsInStock: d.cartonsInStock,
      notes: d.notes ?? "",
      lowStockThreshold: d.lowStockThreshold,
    });
  }

  async function onDelete(d: TileDesign) {
    if (admin?.role !== "owner") {
      setError("Only the owner can delete designs.");
      return;
    }
    if (!window.confirm(`Delete design ${d.designCode}?`)) return;
    const res = await fetch(`/api/designs/${d.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Delete failed");
      return;
    }
    setMessage(`Deleted ${d.designCode}.`);
    if (editing?.id === d.id) resetForm();
    await load(query);
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Designs</h2>
        <p className="mt-1 text-sm text-slate-500">
          Persistent tile designs. Stock is in cartons only.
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
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="mb-4 text-lg font-semibold">
          {editing ? `Edit ${editing.designCode}` : "Add design"}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Design code
            </span>
            <input
              required
              value={form.designCode}
              onChange={(e) =>
                setForm((f) => ({ ...f, designCode: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Tile size
            </span>
            <select
              value={form.size}
              onChange={(e) =>
                setForm((f) => ({ ...f, size: e.target.value as TileSize }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {TILE_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {!editing && (
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Cartons in stock
              </span>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.cartonsInStock}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    cartonsInStock: Number(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
          )}
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Low-stock threshold
            </span>
            <input
              type="number"
              min={0}
              step={1}
              value={form.lowStockThreshold}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  lowStockThreshold: Number(e.target.value),
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="mb-1 block font-medium text-slate-700">Notes</span>
            <input
              value={form.notes}
              onChange={(e) =>
                setForm((f) => ({ ...f, notes: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            {editing ? "Save changes" : "Add design"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold">All designs</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load(query);
            }}
            className="flex gap-2"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search design code…"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:max-w-xs"
            />
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              Search
            </button>
          </form>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Size</th>
                  <th className="py-2 pr-3">Cartons</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((d) => {
                  const low = d.cartonsInStock <= d.lowStockThreshold;
                  return (
                    <tr key={d.id}>
                      <td className="py-2.5 pr-3 font-medium">{d.designCode}</td>
                      <td className="py-2.5 pr-3">{d.size}</td>
                      <td className="py-2.5 pr-3">{d.cartonsInStock}</td>
                      <td className="py-2.5 pr-3">
                        {low ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                            Low stock
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">OK</span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(d)}
                            className="text-sm font-medium hover:underline"
                          >
                            Edit
                          </button>
                          {admin?.role === "owner" && (
                            <button
                              type="button"
                              onClick={() => void onDelete(d)}
                              className="text-sm font-medium text-red-600 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No designs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
