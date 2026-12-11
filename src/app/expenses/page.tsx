"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ReceiptIndianRupee, Search } from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import {
  formatINR,
  formatVehiclePlate,
  formatDateDDMMYYYY,
} from "@/lib/formatters";
import { StatusBadge } from "@/components/StatusBadge";
import { TripExpenseDrawer, TripRecord } from "@/components/TripExpenseDrawer";

export default function TripExpensesPage() {
  const { selectedFirmId, selectedFirm } = useFirm();
  const [trips, setTrips] = useState<TripRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<TripRecord | null>(null);

  const loadTrips = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/trips?firmId=${encodeURIComponent(selectedFirmId)}`);
      if (res.ok) setTrips(await res.json());
    } catch (err) {
      console.error("Failed to load trip expenses:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  const filtered = trips.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.vehicle.registrationNumber.toLowerCase().includes(q) ||
      t.client.companyName.toLowerCase().includes(q) ||
      t.destination.toLowerCase().includes(q) ||
      t.primaryDriver.name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Trip Expenses &amp; Settlements
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Diesel 1/2, Toll, Hamali, Driver Payouts, Margins &amp; Client Receivables{" "}
            {selectedFirm ? `• ${selectedFirm.name}` : ""}
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by vehicle, client, driver..."
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Trip / Date</th>
                <th className="py-3 px-3">Vehicle &amp; Route</th>
                <th className="py-3 px-3 text-right">Advance</th>
                <th className="py-3 px-3 text-right">Diesel (1+2)</th>
                <th className="py-3 px-3 text-right">Other Exp</th>
                <th className="py-3 px-3 text-right">Total Exp</th>
                <th className="py-3 px-3 text-right">Billed</th>
                <th className="py-3 px-3 text-right">Margin</th>
                <th className="py-3 px-3 text-right">Receivable</th>
                <th className="py-3 px-3 text-right">Driver Settle</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-8 text-center text-slate-500">
                    {loading ? "Loading expenses..." : "No trips found."}
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const exp = t.expense;
                  const dieselTotal = (exp?.dieselExp1 ?? 0) + (exp?.dieselExp2 ?? 0);
                  const otherExp = (exp?.totalTripExpense ?? 0) - dieselTotal;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-800">
                          #{t.serialNo}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {formatDateDDMMYYYY(t.tripDate)}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono font-bold text-slate-900">
                          {formatVehiclePlate(t.vehicle.registrationNumber)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.client.companyName} • {t.destination}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                        {formatINR(exp?.vehicleAdvance)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                        {formatINR(dieselTotal)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                        {formatINR(otherExp)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                        {formatINR(exp?.totalTripExpense)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                        {formatINR(exp?.freightChargesBilled)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-bold ${
                          (exp?.freightMargin ?? 0) >= 0
                            ? "text-emerald-700"
                            : "text-rose-600"
                        }`}
                      >
                        {formatINR(exp?.freightMargin)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-amber-700">
                        {formatINR(exp?.balanceReceivable)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-blue-700">
                        {formatINR(exp?.driverBalanceSettlement)}
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTrip(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <ReceiptIndianRupee className="w-3 h-3" />
                          Settle
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TripExpenseDrawer
        trip={selectedTrip}
        onClose={() => setSelectedTrip(null)}
        onSaved={loadTrips}
      />
    </div>
  );
}
