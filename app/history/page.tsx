"use client";

import { useInventory } from "@/lib/inventory-context";

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function HistoryPage() {
  const { sales } = useInventory();

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">Sales history</h2>
        <p className="mt-1 text-sm text-slate-500">
          Design code, size, cartons sold, date, and who recorded the sale. No
          amounts or pricing.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Date</th>
              <th className="py-2 pr-4 font-medium">Design code</th>
              <th className="py-2 pr-4 font-medium">Size</th>
              <th className="py-2 pr-4 font-medium">Cartons sold</th>
              <th className="py-2 font-medium">Recorded by</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((s) => (
              <tr key={s.id}>
                <td className="py-2.5 pr-4 text-slate-600">
                  {formatWhen(s.soldAt)}
                </td>
                <td className="py-2.5 pr-4 font-medium text-slate-900">
                  {s.designCode}
                </td>
                <td className="py-2.5 pr-4 text-slate-600">{s.size}</td>
                <td className="py-2.5 pr-4 text-slate-900">{s.cartonsSold}</td>
                <td className="py-2.5 text-slate-600">{s.recordedBy}</td>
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
      </div>
    </div>
  );
}
