"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Truck,
  IndianRupee,
  TrendingUp,
  Clock,
  Wallet,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import {
  formatINR,
  formatVehiclePlate,
  formatDateDDMMYYYY,
  RtoAlertItem,
} from "@/lib/formatters";
import { StatusBadge } from "@/components/StatusBadge";
import { RtoRenewModal } from "@/components/RtoRenewModal";
import { TripRecord } from "@/components/TripExpenseDrawer";

interface DashboardData {
  kpis: {
    activeTrips: number;
    totalTrips: number;
    totalFreightBilledThisMonth: number;
    netFreightMarginThisMonth: number;
    totalFreightBilledAll: number;
    totalNetMarginAll: number;
    pendingReceivables: number;
    totalAdvancesOut: number;
  };
  rtoAlerts: RtoAlertItem[];
  recentTrips: TripRecord[];
}

export default function DashboardPage() {
  const { selectedFirmId, selectedFirm } = useFirm();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [renewAlert, setRenewAlert] = useState<RtoAlertItem | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?firmId=${encodeURIComponent(selectedFirmId)}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const kpis = data?.kpis;
  const rtoAlerts = data?.rtoAlerts ?? [];
  const recentTrips = data?.recentTrips ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Dashboard &amp; RTO Compliance Monitor
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {selectedFirm
              ? `${selectedFirm.name} (${selectedFirm.defaultBankName})`
              : "Consolidated view across Harshad Roadlines & Yogesh Roadlines"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/dispatch"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
          >
            Open Dispatch Register
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-500">
            <span>Active Trips</span>
            <Truck className="w-4 h-4 text-blue-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-1.5 sm:mt-2 font-mono">
            {kpis?.activeTrips ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Of {kpis?.totalTrips ?? 0} total
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-500">
            <span>Billed (Month)</span>
            <IndianRupee className="w-4 h-4 text-indigo-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-1.5 sm:mt-2 font-mono truncate">
            {formatINR(kpis?.totalFreightBilledThisMonth)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate">
            All: {formatINR(kpis?.totalFreightBilledAll)}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-500">
            <span>Net Margin</span>
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 mt-1.5 sm:mt-2 font-mono truncate">
            {formatINR(kpis?.netFreightMarginThisMonth)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 truncate">
            All: {formatINR(kpis?.totalNetMarginAll)}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-500">
            <span>Receivables</span>
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700 mt-1.5 sm:mt-2 font-mono truncate">
            {formatINR(kpis?.pendingReceivables)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Client balance due</div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white border border-[#E2E8F0] rounded-xl p-3.5 sm:p-4 shadow-2xs">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-slate-500">
            <span>Total Advances Out</span>
            <Wallet className="w-4 h-4 text-slate-700 shrink-0" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 mt-1.5 sm:mt-2 font-mono">
            {formatINR(kpis?.totalAdvancesOut)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Unsettled trip advances</div>
        </div>
      </div>

      {/* RTO Compliance Alert Panel */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
            <h2 className="text-sm font-bold text-slate-900">
              RTO Compliance Alerts
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-100 text-rose-700">
              {rtoAlerts.length}
            </span>
          </div>
          <Link
            href="/fleet"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            Fleet Matrix →
          </Link>
        </div>

        {rtoAlerts.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            All vehicles are RTO compliant for the next 30 days.
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {rtoAlerts.map((alert) => (
                <div key={`${alert.vehicleId}-${alert.docField}`} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold text-sm text-slate-900">
                        {formatVehiclePlate(alert.registrationNumber)}
                      </div>
                      <div className="text-xs text-slate-500">{alert.firmName}</div>
                    </div>
                    <StatusBadge status={alert.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2 border border-[#E2E8F0]">
                    <span className="font-semibold text-slate-800">{alert.docLabel}</span>
                    <span
                      className={`font-semibold ${
                        (alert.daysRemaining ?? 0) < 0 ? "text-rose-600" : "text-amber-700"
                      }`}
                    >
                      {formatDateDDMMYYYY(alert.expiryDate)} (
                      {(alert.daysRemaining ?? 0) < 0
                        ? `${Math.abs(alert.daysRemaining ?? 0)}d overdue`
                        : `${alert.daysRemaining}d left`}
                      )
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRenewAlert(alert)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Renew Document
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-4">Vehicle No</th>
                    <th className="py-2.5 px-4">Firm</th>
                    <th className="py-2.5 px-4">Document</th>
                    <th className="py-2.5 px-4">Expiry Date</th>
                    <th className="py-2.5 px-4">Urgency</th>
                    <th className="py-2.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {rtoAlerts.map((alert) => (
                    <tr
                      key={`${alert.vehicleId}-${alert.docField}`}
                      className="hover:bg-slate-50/80"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">
                        {formatVehiclePlate(alert.registrationNumber)}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{alert.firmName}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {alert.docLabel}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">
                        {formatDateDDMMYYYY(alert.expiryDate)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={alert.status} />
                          <span
                            className={`font-semibold ${
                              (alert.daysRemaining ?? 0) < 0
                                ? "text-rose-600"
                                : "text-amber-700"
                            }`}
                          >
                            {(alert.daysRemaining ?? 0) < 0
                              ? `${Math.abs(alert.daysRemaining ?? 0)}d overdue`
                              : `in ${alert.daysRemaining}d`}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setRenewAlert(alert)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <AlertTriangle className="w-3 h-3" />
                          Renew Document
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Recent Dispatches */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50/70">
          <h2 className="text-sm font-bold text-slate-900">Recent Dispatches</h2>
          <Link
            href="/dispatch"
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            Go to Register →
          </Link>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-[#E2E8F0]">
          {recentTrips.map((t) => (
            <div key={t.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">#{t.serialNo}</span>
                  <span className="font-mono text-xs font-bold text-slate-900">
                    {formatVehiclePlate(t.vehicle.registrationNumber)}
                  </span>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div className="text-xs font-semibold text-slate-900">
                {t.client.companyName} ({t.client.plantLocation})
              </div>
              <div className="text-[11px] text-slate-500 flex items-center justify-between">
                <span>{t.origin} → {t.destination}</span>
                <span className="font-mono">{formatDateDDMMYYYY(t.tripDate)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-[#E2E8F0]">
                  <span className="text-[10px] text-slate-500 block">Billed</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatINR(t.expense?.freightChargesBilled)}
                  </span>
                </div>
                <div className="bg-emerald-50/60 rounded-lg px-2.5 py-1.5 border border-emerald-200">
                  <span className="text-[10px] text-emerald-700 block">Margin</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {formatINR(t.expense?.freightMargin)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-4">Sr.</th>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Firm</th>
                <th className="py-2.5 px-4">Client &amp; Route</th>
                <th className="py-2.5 px-4">Vehicle</th>
                <th className="py-2.5 px-4 text-right">Billed</th>
                <th className="py-2.5 px-4 text-right">Margin</th>
                <th className="py-2.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {recentTrips.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-4 font-mono text-slate-600">#{t.serialNo}</td>
                  <td className="py-2.5 px-4 font-mono text-slate-700">
                    {formatDateDDMMYYYY(t.tripDate)}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">{t.firm.name}</td>
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-900">
                      {t.client.companyName} ({t.client.plantLocation})
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {t.origin} → {t.destination}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-800">
                    {formatVehiclePlate(t.vehicle.registrationNumber)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900">
                    {formatINR(t.expense?.freightChargesBilled)}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono font-semibold text-emerald-700">
                    {formatINR(t.expense?.freightMargin)}
                  </td>
                  <td className="py-2.5 px-4">
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <RtoRenewModal
        alert={renewAlert}
        onClose={() => setRenewAlert(null)}
        onSuccess={loadDashboard}
      />
    </div>
  );
}
