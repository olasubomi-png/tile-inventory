"use client";

import { useEffect, useState } from "react";
import type { SaleRecord } from "@/lib/types";

export default function HistoryPage() {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Failed");
        setSales(j.sales);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Sales history</h2>
        <p className="mt-1 text-sm text-slate-500">
          Design code, size, cartons, date, and administrator. No amounts.
        </p>
      </header>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Design code</th>
                <th className="py-2 pr-4">Size</th>
                <th className="py-2 pr-4">Cartons sold</th>
                <th className="py-2">Recorded by</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-4 text-slate-600">
                    {new Date(s.soldAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 font-medium">{s.designCode}</td>
                  <td className="py-2.5 pr-4">{s.size}</td>
                  <td className="py-2.5 pr-4">{s.cartonsSold}</td>
                  <td className="py-2.5">{s.recordedByUsername}</td>
                </tr>
              ))}
              {sales.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No sales yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
