"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { X, Printer, CheckCircle2, ReceiptIndianRupee } from "lucide-react";
import {
  computeTripFinancials,
  formatINR,
  formatVehiclePlate,
  formatDateDDMMYYYY,
} from "@/lib/formatters";

export interface TripRecord {
  id: string;
  serialNo: number;
  firmId: string;
  tripDate: string;
  tripCategory: string;
  origin: string;
  destination: string;
  tripType: string;
  noOfDays: number;
  loadUnitCount: number | null;
  lrNumber: string | null;
  podVerified: boolean;
  guestName: string | null;
  openingOdometer: number | null;
  closingOdometer: number | null;
  totalKm: number | null;
  extraRunningKm: number | null;
  extraRunningCharges: number | null;
  extraRunningRemarks: string | null;
  status: string;
  primaryDriverShare: number;
  secondaryDriverShare: number | null;
  firm: { id: string; name: string; defaultBankName: string };
  client: { id: string; companyName: string; plantLocation: string };
  vehicle: { id: string; registrationNumber: string; vehicleType: string };
  primaryDriver: { id: string; name: string };
  secondaryDriver: { id: string; name: string } | null;
  expense: {
    vehicleAdvance: number;
    dieselExp1: number;
    dieselBillNo1: string | null;
    dieselExp2: number;
    dieselBillNo2: string | null;
    tollFastagExp: number;
    lunchDinnerExp: number;
    hamaliExp: number;
    driverCharges1: number;
    driverCharges2: number;
    otherMiscExp: number;
    totalTripExpense: number;
    freightChargesBilled: number;
    freightMargin: number;
    freightPaidAmount: number;
    balanceReceivable: number;
    driverBalanceSettlement: number;
  } | null;
  vouchers?: Array<{ id: string; voucherNo: string; voucherType: string }>;
}

interface TripExpenseDrawerProps {
  trip: TripRecord | null;
  onClose: () => void;
  onSaved: () => void;
}

export function TripExpenseDrawer({ trip, onClose, onSaved }: TripExpenseDrawerProps) {
  const [form, setForm] = useState({
    vehicleAdvance: 0,
    dieselExp1: 0,
    dieselBillNo1: "",
    dieselExp2: 0,
    dieselBillNo2: "",
    tollFastagExp: 0,
    lunchDinnerExp: 0,
    hamaliExp: 0,
    driverCharges1: 0,
    driverCharges2: 0,
    otherMiscExp: 0,
    freightChargesBilled: 0,
    freightPaidAmount: 0,
    status: "DISPATCHED",
    podVerified: false,
  });

  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedVouchers, setGeneratedVouchers] = useState<
    Array<{ id: string; voucherNo: string; voucherType: string }>
  >([]);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (trip) {
      setForm({
        vehicleAdvance: trip.expense?.vehicleAdvance ?? 0,
        dieselExp1: trip.expense?.dieselExp1 ?? 0,
        dieselBillNo1: trip.expense?.dieselBillNo1 ?? "",
        dieselExp2: trip.expense?.dieselExp2 ?? 0,
        dieselBillNo2: trip.expense?.dieselBillNo2 ?? "",
        tollFastagExp: trip.expense?.tollFastagExp ?? 0,
        lunchDinnerExp: trip.expense?.lunchDinnerExp ?? 0,
        hamaliExp: trip.expense?.hamaliExp ?? 0,
        driverCharges1: trip.expense?.driverCharges1 ?? 0,
        driverCharges2: trip.expense?.driverCharges2 ?? 0,
        otherMiscExp: trip.expense?.otherMiscExp ?? 0,
        freightChargesBilled: trip.expense?.freightChargesBilled ?? 0,
        freightPaidAmount: trip.expense?.freightPaidAmount ?? 0,
        status: trip.status,
        podVerified: trip.podVerified,
      });
      setGeneratedVouchers(trip.vouchers ?? []);
      setError("");
      setSuccessMsg("");
    }
  }, [trip]);

  if (!trip) return null;

  const live = computeTripFinancials(form);

  const numField = (key: keyof typeof form, label: string) => (
    <div>
      <label className="block text-[11px] font-semibold text-slate-600 mb-1">{label}</label>
      <input
        type="number"
        min="0"
        step="any"
        value={form[key] as number}
        onChange={(e) => setForm((f) => ({ ...f, [key]: Number(e.target.value || 0) }))}
        className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
      />
    </div>
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/trips/${trip.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: form.status,
          podVerified: form.podVerified,
          expense: {
            vehicleAdvance: form.vehicleAdvance,
            dieselExp1: form.dieselExp1,
            dieselBillNo1: form.dieselBillNo1 || null,
            dieselExp2: form.dieselExp2,
            dieselBillNo2: form.dieselBillNo2 || null,
            tollFastagExp: form.tollFastagExp,
            lunchDinnerExp: form.lunchDinnerExp,
            hamaliExp: form.hamaliExp,
            driverCharges1: form.driverCharges1,
            driverCharges2: form.driverCharges2,
            otherMiscExp: form.otherMiscExp,
            freightChargesBilled: form.freightChargesBilled,
            freightPaidAmount: form.freightPaidAmount,
          },
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update trip expenses");
      }
      setSuccessMsg("Expenses & billing saved.");
      onSaved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateVouchers = async () => {
    setGenerating(true);
    setError("");
    setSuccessMsg("");
    try {
      // Save latest expenses first so generated vouchers use exact current figures
      await fetch(`/api/trips/${trip.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: form.status,
          podVerified: form.podVerified,
          expense: {
            vehicleAdvance: form.vehicleAdvance,
            dieselExp1: form.dieselExp1,
            dieselBillNo1: form.dieselBillNo1 || null,
            dieselExp2: form.dieselExp2,
            dieselBillNo2: form.dieselBillNo2 || null,
            tollFastagExp: form.tollFastagExp,
            lunchDinnerExp: form.lunchDinnerExp,
            hamaliExp: form.hamaliExp,
            driverCharges1: form.driverCharges1,
            driverCharges2: form.driverCharges2,
            otherMiscExp: form.otherMiscExp,
            freightChargesBilled: form.freightChargesBilled,
            freightPaidAmount: form.freightPaidAmount,
          },
        }),
      });

      const res = await fetch(`/api/trips/${trip.id}/generate-vouchers`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate vouchers");
      }
      setGeneratedVouchers((prev) => [...prev, ...(data.vouchers || [])]);
      setSuccessMsg(`Generated ${data.vouchers?.length ?? 0} voucher(s) automatically.`);
      onSaved();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Voucher generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex justify-end">
      <div className="bg-white w-full max-w-2xl h-full overflow-y-auto shadow-2xl border-l border-[#E2E8F0] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2">
              <ReceiptIndianRupee className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">
                Trip #{trip.serialNo} Expenses & Settlement
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {trip.firm.name} &bull; {formatDateDDMMYYYY(trip.tripDate)} &bull;{" "}
              <span className="font-mono font-semibold text-slate-700">
                {formatVehiclePlate(trip.vehicle.registrationNumber)}
              </span>{" "}
              &bull; {trip.origin} → {trip.destination}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6 flex-1">
          {/* Live Auto-Computed Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-[#E2E8F0] rounded-lg p-3">
              <div className="text-[11px] font-medium text-slate-500">Total Trip Exp</div>
              <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                {formatINR(live.totalTripExpense)}
              </div>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3">
              <div className="text-[11px] font-medium text-emerald-700">Freight Margin</div>
              <div
                className={`text-sm font-bold font-mono mt-0.5 ${
                  live.freightMargin >= 0 ? "text-emerald-700" : "text-rose-600"
                }`}
              >
                {formatINR(live.freightMargin)}
              </div>
            </div>
            <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3">
              <div className="text-[11px] font-medium text-amber-800">Client Receivable</div>
              <div className="text-sm font-bold font-mono text-amber-800 mt-0.5">
                {formatINR(live.balanceReceivable)}
              </div>
            </div>
            <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-3">
              <div className="text-[11px] font-medium text-blue-800">Driver Bal. Settle</div>
              <div className="text-sm font-bold font-mono text-blue-800 mt-0.5">
                {formatINR(live.driverBalanceSettlement)}
              </div>
            </div>
          </div>

          {/* Diesel Section */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Diesel & Advance
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {numField("vehicleAdvance", "Vehicle Advance (₹)")}
              {numField("dieselExp1", "Diesel Exp 1 (₹)")}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Diesel Bill No 1
                </label>
                <input
                  type="text"
                  value={form.dieselBillNo1}
                  onChange={(e) => setForm((f) => ({ ...f, dieselBillNo1: e.target.value }))}
                  placeholder="e.g. HP-4412"
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {numField("dieselExp2", "Diesel Exp 2 (₹)")}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Diesel Bill No 2
                </label>
                <input
                  type="text"
                  value={form.dieselBillNo2}
                  onChange={(e) => setForm((f) => ({ ...f, dieselBillNo2: e.target.value }))}
                  placeholder="e.g. IOC-8910"
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Route & Driver Charges */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Route Expenses & Driver Payouts
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {numField("tollFastagExp", "Toll / FASTag (₹)")}
              {numField("lunchDinnerExp", "Lunch / Dinner (₹)")}
              {numField("hamaliExp", "Hamali (₹)")}
              {numField("driverCharges1", `Driver 1 (${trip.primaryDriver.name}) (₹)`)}
              {numField(
                "driverCharges2",
                trip.secondaryDriver
                  ? `Driver 2 (${trip.secondaryDriver.name}) (₹)`
                  : "Driver 2 Charges (₹)"
              )}
              {numField("otherMiscExp", "Other Misc (₹)")}
            </div>
          </div>

          {/* Billing & Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Client Billing & Trip Status
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {numField("freightChargesBilled", "Freight Billed (₹)")}
              {numField("freightPaidAmount", "Paid by Client (₹)")}
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Trip Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full px-2.5 py-1.5 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="DISPATCHED">DISPATCHED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="BILLED">BILLED</option>
                  <option value="SETTLED">SETTLED</option>
                </select>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 mt-3 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.podVerified}
                onChange={(e) => setForm((f) => ({ ...f, podVerified: e.target.checked }))}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              POD (Proof of Delivery) Verified
            </label>
          </div>

          {/* Linked Vouchers */}
          {generatedVouchers.length > 0 && (
            <div className="bg-slate-50 border border-[#E2E8F0] rounded-lg p-3 space-y-2">
              <div className="text-xs font-semibold text-slate-700">
                Linked Payment Vouchers ({generatedVouchers.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {generatedVouchers.map((v) => (
                  <Link
                    key={v.id}
                    href={`/vouchers/${v.id}/print`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E2E8F0] hover:border-blue-400 text-xs font-medium text-slate-800"
                  >
                    <Printer className="w-3.5 h-3.5 text-blue-600" />
                    <span className="font-mono">{v.voucherNo}</span>
                    <span className="text-slate-400">({v.voucherType.replace("_PAYMENT", "")})</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {successMsg}
            </div>
          )}

          <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGenerateVouchers}
              disabled={generating || saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-slate-800 text-white disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              {generating ? "Generating..." : "Generate Voucher from Trip"}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Expenses"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
