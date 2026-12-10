type Props = {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "warn";
};

export function StatCard({ label, value, hint, tone = "default" }: Props) {
  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm ${
        tone === "warn" ? "border-amber-300" : "border-slate-200"
      }`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold tracking-tight ${
          tone === "warn" ? "text-amber-700" : "text-slate-900"
        }`}
      >
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
    </div>
  );
}
