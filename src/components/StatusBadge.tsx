"use client";

import React from "react";

const STATUS_STYLES: Record<string, string> = {
  SETTLED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  VALID: "bg-emerald-50 text-emerald-700 border-emerald-200",
  BILLED: "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-amber-50 text-amber-700 border-amber-200",
  EXPIRING_SOON: "bg-amber-50 text-amber-700 border-amber-200",
  DISPATCHED: "bg-slate-100 text-slate-700 border-slate-300",
  EXPIRED: "bg-rose-50 text-rose-700 border-rose-200",
  UNPAID: "bg-rose-50 text-rose-700 border-rose-200",
  MISSING: "bg-slate-100 text-slate-600 border-slate-200",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const cls = STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}
