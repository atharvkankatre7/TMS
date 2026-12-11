"use client";

import React from "react";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";

export function PrintVoucherActions({ voucherNo }: { voucherNo: string }) {
  return (
    <div className="no-print max-w-[780px] mx-auto mb-4 flex items-center justify-between">
      <Link
        href="/vouchers"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#E2E8F0] text-slate-700 hover:bg-slate-50"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Vouchers
      </Link>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500 font-mono">Voucher {voucherNo}</span>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}
