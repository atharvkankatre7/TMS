"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Download } from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import { formatINR, formatVehiclePlate } from "@/lib/formatters";

interface ClientReportRow {
  clientKey: string;
  companyName: string;
  plantLocation: string;
  tripCount: number;
  totalBilled: number;
  totalExpense: number;
  totalMargin: number;
  totalPaid: number;
  balanceReceivable: number;
}

interface VehicleReportRow {
  vehicleId: string;
  registrationNumber: string;
  vehicleType: string;
  firmName: string;
  tripCount: number;
  totalBilled: number;
  totalDiesel: number;
  totalExpense: number;
  totalMargin: number;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join(
    "\n"
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const { selectedFirmId, selectedFirm } = useFirm();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [clientReport, setClientReport] = useState<ClientReportRow[]>([]);
  const [vehicleReport, setVehicleReport] = useState<VehicleReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ firmId: selectedFirmId });
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);
      const res = await fetch(`/api/reports?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setClientReport(json.clientReport ?? []);
        setVehicleReport(json.vehicleReport ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId, fromDate, toDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const exportClientsCsv = () => {
    downloadCsv(
      `client-billing-margin-${new Date().toISOString().split("T")[0]}.csv`,
      ["Company", "Plant Location", "Trips", "Billed (INR)", "Expense (INR)", "Margin (INR)", "Paid (INR)", "Receivable (INR)"],
      clientReport.map((r) => [
        r.companyName,
        r.plantLocation,
        r.tripCount,
        r.totalBilled,
        r.totalExpense,
        r.totalMargin,
        r.totalPaid,
        r.balanceReceivable,
      ])
    );
  };

  const exportVehiclesCsv = () => {
    downloadCsv(
      `vehicle-profitability-${new Date().toISOString().split("T")[0]}.csv`,
      ["Vehicle No", "Firm", "Type", "Trips", "Billed (INR)", "Diesel (INR)", "Total Expense (INR)", "Net Margin (INR)"],
      vehicleReport.map((r) => [
        formatVehiclePlate(r.registrationNumber),
        r.firmName,
        r.vehicleType,
        r.tripCount,
        r.totalBilled,
        r.totalDiesel,
        r.totalExpense,
        r.totalMargin,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Reports &amp; CSV Export
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Client-wise Billing &amp; Vehicle-wise Profitability{" "}
            {selectedFirm ? `• ${selectedFirm.name}` : "• All Firms"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="text-slate-600 font-medium">From:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
          />
          <label className="text-slate-600 font-medium">To:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
          />
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
              }}
              className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-200/60 rounded-lg font-medium"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Client-wise Billing & Margin Report */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Client-wise Billing &amp; Margin Report
          </h2>
          <button
            type="button"
            onClick={exportClientsCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-slate-800 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
        </div>

        {/* Mobile Client Report Cards */}
        <div className="md:hidden divide-y divide-[#E2E8F0]">
          {clientReport.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {loading ? "Loading report..." : "No data for selected filters."}
            </div>
          ) : (
            clientReport.map((r) => (
              <div key={r.clientKey} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {r.companyName} ({r.plantLocation})
                  </span>
                  <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                    {r.tripCount} trips
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 rounded-lg p-2 border border-[#E2E8F0]">
                    <span className="text-[10px] text-slate-500 block">Billed</span>
                    <span className="font-mono font-bold">{formatINR(r.totalBilled)}</span>
                  </div>
                  <div className="bg-emerald-50/70 rounded-lg p-2 border border-emerald-200">
                    <span className="text-[10px] text-emerald-700 block">Net Margin</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {formatINR(r.totalMargin)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 pt-0.5">
                  <span>Paid: {formatINR(r.totalPaid)}</span>
                  <span className="text-amber-700 font-semibold">
                    Due: {formatINR(r.balanceReceivable)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-slate-500 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-4">Client &amp; Plant</th>
                <th className="py-2.5 px-4 text-center">Trips</th>
                <th className="py-2.5 px-4 text-right">Total Billed</th>
                <th className="py-2.5 px-4 text-right">Total Expense</th>
                <th className="py-2.5 px-4 text-right">Net Margin</th>
                <th className="py-2.5 px-4 text-right">Paid</th>
                <th className="py-2.5 px-4 text-right">Receivable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {clientReport.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    {loading ? "Loading report..." : "No data for selected filters."}
                  </td>
                </tr>
              ) : (
                clientReport.map((r) => (
                  <tr key={r.clientKey} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4">
                      <span className="font-semibold text-slate-900">{r.companyName}</span>{" "}
                      <span className="text-slate-500">({r.plantLocation})</span>
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono">{r.tripCount}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold">
                      {formatINR(r.totalBilled)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                      {formatINR(r.totalExpense)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">
                      {formatINR(r.totalMargin)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                      {formatINR(r.totalPaid)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-amber-700">
                      {formatINR(r.balanceReceivable)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vehicle-wise Profitability Report */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            Vehicle-wise Profitability Report
          </h2>
          <button
            type="button"
            onClick={exportVehiclesCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-slate-800 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            Download CSV
          </button>
        </div>

        {/* Mobile Vehicle Report Cards */}
        <div className="md:hidden divide-y divide-[#E2E8F0]">
          {vehicleReport.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {loading ? "Loading report..." : "No data for selected filters."}
            </div>
          ) : (
            vehicleReport.map((r) => (
              <div key={r.vehicleId} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono font-bold text-slate-900">
                      {formatVehiclePlate(r.registrationNumber)}
                    </div>
                    <div className="text-[11px] text-slate-500">{r.firmName}</div>
                  </div>
                  <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                    {r.tripCount} trips
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-50 rounded-lg p-2 border border-[#E2E8F0]">
                    <span className="text-[10px] text-slate-500 block">Billed</span>
                    <span className="font-mono font-bold">{formatINR(r.totalBilled)}</span>
                  </div>
                  <div className="bg-emerald-50/70 rounded-lg p-2 border border-emerald-200">
                    <span className="text-[10px] text-emerald-700 block">Net Margin</span>
                    <span className="font-mono font-bold text-emerald-700">
                      {formatINR(r.totalMargin)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-slate-500 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-4">Vehicle No</th>
                <th className="py-2.5 px-4">Firm</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4 text-center">Trips</th>
                <th className="py-2.5 px-4 text-right">Billed</th>
                <th className="py-2.5 px-4 text-right">Diesel Cost</th>
                <th className="py-2.5 px-4 text-right">Total Expense</th>
                <th className="py-2.5 px-4 text-right">Net Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {vehicleReport.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-500">
                    {loading ? "Loading report..." : "No data for selected filters."}
                  </td>
                </tr>
              ) : (
                vehicleReport.map((r) => (
                  <tr key={r.vehicleId} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                      {formatVehiclePlate(r.registrationNumber)}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{r.firmName}</td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {r.vehicleType === "GUEST_CAR" ? "Guest Car" : "Freight Truck"}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono">{r.tripCount}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold">
                      {formatINR(r.totalBilled)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                      {formatINR(r.totalDiesel)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                      {formatINR(r.totalExpense)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">
                      {formatINR(r.totalMargin)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
