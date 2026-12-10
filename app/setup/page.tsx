"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SetupPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((r) => r.json())
      .then((d) => {
        if (d.needsSetup === false) {
          setInfo("Setup already completed. Please sign in.");
        }
        if (d.error) setError(d.error);
      })
      .catch(() => setError("Could not reach server."))
      .finally(() => setChecking(false));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "olamilekan",
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Setup failed");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">
          First-time owner setup
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Creates the owner account <strong>olamilekan</strong> with a password
          you choose. Passwords are hashed with bcrypt and never stored in
          plaintext. No default password is shipped in code.
        </p>

        {checking ? (
          <p className="mt-6 text-sm text-slate-500">Checking setup status…</p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {(error || info) && (
              <div
                className={`rounded-lg px-3 py-2 text-sm ${
                  error
                    ? "border border-red-200 bg-red-50 text-red-800"
                    : "border border-amber-200 bg-amber-50 text-amber-900"
                }`}
              >
                {error ?? info}
              </div>
            )}
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Owner username
              </span>
              <input
                value="olamilekan"
                disabled
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-600"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Password (min 10 characters)
              </span>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                autoComplete="new-password"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">
                Confirm password
              </span>
              <input
                type="password"
                required
                minLength={10}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
                autoComplete="new-password"
              />
            </label>
            <button
              type="submit"
              disabled={busy || Boolean(info)}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {busy ? "Creating owner…" : "Create owner account"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Already set up?{" "}
          <Link href="/login" className="font-medium text-slate-800 underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
