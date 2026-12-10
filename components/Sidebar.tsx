"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useInventory } from "@/lib/inventory-context";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/designs", label: "Designs" },
  { href: "/sales", label: "Record sale" },
  { href: "/stock", label: "Restock / adjust" },
  { href: "/history", label: "Sales history" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentAdmin, setCurrentAdmin, admins } = useInventory();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-40 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white shadow lg:hidden"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        Menu
      </button>

      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-slate-700 px-5 py-6">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Private system
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-white">
            Tile Inventory
          </h1>
          <p className="mt-1 text-xs text-slate-400">Carton-based stock only</p>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-slate-700 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 px-4 py-4">
          <label className="mb-1 block text-xs text-slate-400">
            Acting as (demo only — not real login)
          </label>
          <select
            value={currentAdmin}
            onChange={(e) =>
              setCurrentAdmin(e.target.value as (typeof admins)[number])
            }
            className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-2 text-sm text-white"
          >
            {admins.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </aside>
    </>
  );
}
