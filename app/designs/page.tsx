"use client";

import { useMemo, useState } from "react";
import { useInventory } from "@/lib/inventory-context";
import { TILE_SIZES, type TileDesign, type TileSize } from "@/lib/types";

const emptyForm = {
  designCode: "",
  size: "60x60" as TileSize,
  cartonsInStock: 0,
  notes: "",
  lowStockThreshold: 10,
};

export default function DesignsPage() {
  const { searchDesigns, addDesign, updateDesign, deleteDesign } =
    useInventory();

  const [query, setQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<TileDesign | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const rows = useMemo(() => searchDesigns(query), [searchDesigns, query]);

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    if (editing) {
      const result = updateDesign(editing.id, {
        designCode: form.designCode,
        size: form.size,
        notes: form.notes,
        lowStockThreshold: form.lowStockThreshold,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage(`Updated ${form.designCode.toUpperCase()}.`);
    } else {
      const result = addDesign({
        designCode: form.designCode,
        size: form.size,
        cartonsInStock: Number(form.cartonsInStock),
        notes: form.notes,
        lowStockThreshold: Number(form.lowStockThreshold),
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMessage(`Added ${form.designCode.toUpperCase()}.`);
    }
    resetForm();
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
    setError(null);
    setMessage(null);
  }

  function onDelete(d: TileDesign) {
    if (
      !window.confirm(
        `Delete design ${d.designCode}? This only affects sample data in this browser.`
      )
    ) {
      return;
    }
    const result = deleteDesign(d.id);
    if (!result.ok) setError(result.error);
    else {
      setMessage(`Deleted ${d.designCode}.`);
      if (editing?.id === d.id) resetForm();
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Designs</h2>
        <p className="mt-1 text-sm text-slate-500">
          Add, edit, and search tile designs by design code. Stock is in cartons.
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
              placeholder="e.g. TL-6060-C"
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
              Low-stock threshold (cartons)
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
              placeholder="Optional"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            {editing ? "Save changes" : "Add design"}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold">All designs</h3>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search design code…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:max-w-xs"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Code</th>
                <th className="py-2 pr-3 font-medium">Size</th>
                <th className="py-2 pr-3 font-medium">Cartons</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((d) => {
                const low = d.cartonsInStock <= d.lowStockThreshold;
                return (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3 font-medium">{d.designCode}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{d.size}</td>
                    <td className="py-2.5 pr-3">{d.cartonsInStock}</td>
                    <td className="py-2.5 pr-3">
                      {low ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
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
                          className="text-sm font-medium text-slate-700 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(d)}
                          className="text-sm font-medium text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No designs match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
