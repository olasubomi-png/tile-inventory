"use client";

import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";

type AdminRow = {
  id: string;
  username: string;
  role: string;
  isActive: boolean;
  createdAt: string;
};

export default function AdminsPage() {
  const { admin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [username, setUsername] = useState("olasubomi");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && admin && admin.role !== "owner") {
      router.replace("/");
    }
  }, [admin, authLoading, router]);

  async function load() {
    const res = await fetch("/api/admins");
    const data = await res.json();
    if (res.ok) setAdmins(data.admins || []);
    else setError(data.error || "Failed to load");
  }

  useEffect(() => {
    if (admin?.role === "owner") void load();
  }, [admin?.role]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role: "assistant" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    setMessage(`Assistant ${data.admin.username} created.`);
    setPassword("");
    await load();
  }

  if (authLoading || admin?.role !== "owner") {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">
          Administrators
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Owner-only. Create the assistant account and set its password. Passwords
          are hashed with bcrypt.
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
        onSubmit={onCreate}
        className="max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h3 className="text-lg font-semibold">Create assistant</h3>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">
            Password (min 10 characters)
          </span>
          <input
            type="password"
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            required
            autoComplete="new-password"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Create assistant
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-semibold">Accounts</h3>
        <ul className="divide-y divide-slate-100 text-sm">
          {admins.map((a) => (
            <li key={a.id} className="flex justify-between py-2.5">
              <span>
                <strong>{a.username}</strong>{" "}
                <span className="text-slate-500">({a.role})</span>
              </span>
              <span className="text-slate-500">
                {a.isActive ? "Active" : "Inactive"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
