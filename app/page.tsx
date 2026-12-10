"use client";

import Link from "next/link";
import { StatCard } from "@/components/StatCard";
import { useInventory } from "@/lib/inventory-context";

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function DashboardPage() {
  const { totalDesigns, totalCartons, lowStockDesigns, sales } = useInventory();
  const recent = sales.slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Overview of designs and carton stock. Units are cartons only.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Tile designs" value={totalDesigns} />
        <StatCard label="Cartons in stock" value={totalCartons} />
        <StatCard
          label="Low-stock designs"
          value={lowStockDesigns.length}
          tone={lowStockDesigns.length > 0 ? "warn" : "default"}
          hint="At or below threshold"
        />
        <StatCard label="Sales recorded" value={sales.length} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">
            Low-stock alerts
          </h3>
          <Link
            href="/designs"
            className="text-sm font-medium text-slate-700 hover:underline"
          >
            View designs
          </Link>
        </div>
        {lowStockDesigns.length === 0 ? (
          <p className="text-sm text-slate-500">No designs are low on stock.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {lowStockDesigns.map((d) => (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {d.designCode}
                  </span>
                  <span className="ml-2 text-slate-500">{d.size}</span>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  {d.cartonsInStock} carton
                  {d.cartonsInStock === 1 ? "" : "s"} (threshold{" "}
                  {d.lowStockThreshold})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">Recent sales</h3>
          <Link
            href="/history"
            className="text-sm font-medium text-slate-700 hover:underline"
          >
            Full history
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">No sales recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Design</th>
                  <th className="py-2 pr-4 font-medium">Size</th>
                  <th className="py-2 pr-4 font-medium">Cartons</th>
                  <th className="py-2 font-medium">Recorded by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-4 text-slate-600">
                      {formatWhen(s.soldAt)}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {s.designCode}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{s.size}</td>
                    <td className="py-2.5 pr-4 text-slate-900">
                      {s.cartonsSold}
                    </td>
                    <td className="py-2.5 text-slate-600">{s.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
