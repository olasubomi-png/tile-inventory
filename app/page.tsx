"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { StatCard } from "@/components/StatCard";

type DashboardData = {
  totalDesigns: number;
  totalCartons: number;
  lowStockDesigns: Array<{
    id: string;
    designCode: string;
    size: string;
    cartonsInStock: number;
    lowStockThreshold: number;
  }>;
  recentSales: Array<{
    id: string;
    designCode: string;
    size: string;
    cartonsSold: number;
    recordedByUsername: string;
    soldAt: string;
  }>;
  recentMovements: Array<{
    id: string;
    designCode: string;
    size: string;
    deltaCartons: number;
    movementType: string;
    recordedByUsername: string;
    createdAt: string;
  }>;
};

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Failed to load");
        setData(j);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Error"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading dashboard…</p>;
  }
  if (error || !data) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
        {error || "Unavailable"}
      </div>
    );
  }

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
        <StatCard label="Tile designs" value={data.totalDesigns} />
        <StatCard label="Cartons in stock" value={data.totalCartons} />
        <StatCard
          label="Low-stock designs"
          value={data.lowStockDesigns.length}
          tone={data.lowStockDesigns.length > 0 ? "warn" : "default"}
          hint="At or below threshold"
        />
        <StatCard label="Recent sales shown" value={data.recentSales.length} />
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
        {data.lowStockDesigns.length === 0 ? (
          <p className="text-sm text-slate-500">No designs are low on stock.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.lowStockDesigns.map((d) => (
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

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-900">
              Recent sales
            </h3>
            <Link
              href="/history"
              className="text-sm font-medium text-slate-700 hover:underline"
            >
              Full history
            </Link>
          </div>
          {data.recentSales.length === 0 ? (
            <p className="text-sm text-slate-500">No sales recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {data.recentSales.map((s) => (
                <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <strong>{s.designCode}</strong> · {s.cartonsSold} carton
                    {s.cartonsSold === 1 ? "" : "s"}
                  </span>
                  <span className="text-slate-500">
                    {s.recordedByUsername} · {formatWhen(s.soldAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">
            Recent stock activity
          </h3>
          {data.recentMovements.length === 0 ? (
            <p className="text-sm text-slate-500">No stock movements yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {data.recentMovements.map((m) => (
                <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <strong>{m.designCode}</strong> · {m.movementType} ·{" "}
                    {m.deltaCartons > 0 ? "+" : ""}
                    {m.deltaCartons}
                  </span>
                  <span className="text-slate-500">
                    {m.recordedByUsername} · {formatWhen(m.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
