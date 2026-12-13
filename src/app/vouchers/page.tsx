"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Printer, Trash2, X } from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import {
  formatINR,
  formatVehiclePlate,
  formatDateDDMMYYYY,
} from "@/lib/formatters";
import { StatusBadge } from "@/components/StatusBadge";

interface VoucherRecord {
  id: string;
  voucherNo: string;
  voucherDate: string;
  firmId: string;
  vehicleNumber: string;
  voucherType: string;
  narration: string;
  debitItems: Array<{ accountHead: string; amount: number }>;
  creditAccount: string;
  totalAmount: number;
  preparedBy: string;
  receiverName: string | null;
  firm: {
    id: string;
    name: string;
    defaultBankName: string;
  };
}

export default function VouchersPage() {
  const { firms, selectedFirmId, selectedFirm } = useFirm();
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const loadVouchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/vouchers?firmId=${encodeURIComponent(selectedFirmId)}&voucherType=${typeFilter}`
      );
      if (res.ok) setVouchers(await res.json());
    } catch (err) {
      console.error("Failed to load vouchers:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId, typeFilter]);

  useEffect(() => {
    loadVouchers();
  }, [loadVouchers]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment voucher?")) return;
    await fetch(`/api/vouchers/${id}`, { method: "DELETE" });
    loadVouchers();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Payment Vouchers (Print / PDF)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Exact A5 Landscape Accounting Vouchers{" "}
            {selectedFirm
              ? `• ${selectedFirm.name} (${selectedFirm.defaultBankName})`
              : "• Both Firms"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white"
          >
            <option value="ALL">All Voucher Types</option>
            <option value="DIESEL_PAYMENT">Diesel Payment</option>
            <option value="TRIP_EXPENSE_PAYMENT">Trip Expense Payment</option>
            <option value="GENERAL_PAYMENT">General Payment</option>
          </select>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4" />
            New Manual Voucher
          </button>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {vouchers.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 text-center text-xs text-slate-500">
            {loading ? "Loading vouchers..." : "No vouchers found."}
          </div>
        ) : (
          vouchers.map((v) => (
            <div
              key={v.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-2xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {v.voucherNo}
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {formatVehiclePlate(v.vehicleNumber)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {v.firm.name} &bull; {formatDateDDMMYYYY(v.voucherDate)}
                  </div>
                </div>
                <StatusBadge status="BILLED" label={v.voucherType.replace(/_/g, " ")} />
              </div>

              <p className="text-xs text-slate-600 bg-slate-50 rounded-lg p-2.5 border border-[#E2E8F0]">
                {v.narration}
              </p>

              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-mono font-semibold text-slate-700">
                  Credit: {v.creditAccount}
                </span>
                <span className="font-mono text-sm font-bold text-slate-900">
                  {formatINR(v.totalAmount)}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={`/vouchers/${v.id}/print`}
                  target="_blank"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-slate-800 text-white"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(v.id)}
                  className="p-2.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-[#E2E8F0]"
                  title="Delete voucher"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Voucher No</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Firm</th>
                <th className="py-3 px-4">Vehicle No</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Narration</th>
                <th className="py-3 px-4">Credit To</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {vouchers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    {loading ? "Loading vouchers..." : "No vouchers found."}
                  </td>
                </tr>
              ) : (
                vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {v.voucherNo}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                      {formatDateDDMMYYYY(v.voucherDate)}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{v.firm.name}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800 whitespace-nowrap">
                      {formatVehiclePlate(v.vehicleNumber)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        status="BILLED"
                        label={v.voucherType.replace(/_/g, " ")}
                      />
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {v.narration}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] font-semibold text-slate-800">
                      {v.creditAccount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {formatINR(v.totalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      <Link
                        href={`/vouchers/${v.id}/print`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#1E293B] hover:bg-slate-800 text-white"
                      >
                        <Printer className="w-3 h-3" />
                        Print / PDF
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(v.id)}
                        className="inline-flex items-center p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete voucher"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <CreateVoucherModal
          firms={firms}
          defaultFirmId={selectedFirmId === "ALL" ? firms[0]?.id ?? "" : selectedFirmId}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            loadVouchers();
          }}
        />
      )}
    </div>
  );
}

function CreateVoucherModal({
  firms,
  defaultFirmId,
  onClose,
  onCreated,
}: {
  firms: Array<{ id: string; name: string; defaultBankName: string }>;
  defaultFirmId: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const initialFirm = firms.find((f) => f.id === defaultFirmId) ?? firms[0];
  const [firmId, setFirmId] = useState(initialFirm?.id ?? "");
  const [voucherDate, setVoucherDate] = useState(new Date().toISOString().split("T")[0]);
  const [vehicleNumber, setVehicleNumber] = useState("MH09GW8971");
  const [voucherType, setVoucherType] = useState("TRIP_EXPENSE_PAYMENT");
  const [narration, setNarration] = useState(
    "Being expenses incurred for the trip Jaysingpur to Hosur (Bangalore)"
  );
  const [creditAccount, setCreditAccount] = useState("CASH");
  const [receiverName, setReceiverName] = useState("");
  const [preparedBy, setPreparedBy] = useState("Accountant");
  const [debitItems, setDebitItems] = useState([
    { accountHead: "Driver charges", amount: 2500 },
    { accountHead: "Toll Charges cash", amount: 1800 },
  ]);
  const [saving, setSaving] = useState(false);

  const activeFirm = firms.find((f) => f.id === firmId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firmId,
          voucherDate,
          vehicleNumber,
          voucherType,
          narration,
          creditAccount,
          receiverName,
          preparedBy,
          debitItems: debitItems.filter((d) => d.accountHead.trim() && d.amount > 0),
        }),
      });
      if (res.ok) onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">Create Payment Voucher</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Firm</label>
              <select
                value={firmId}
                onChange={(e) => setFirmId(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                {firms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Voucher Date</label>
              <input
                type="date"
                required
                value={voucherDate}
                onChange={(e) => setVoucherDate(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle No</label>
              <input
                type="text"
                required
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Voucher Type</label>
              <select
                value={voucherType}
                onChange={(e) => setVoucherType(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="TRIP_EXPENSE_PAYMENT">Trip Expense</option>
                <option value="DIESEL_PAYMENT">Diesel Payment</option>
                <option value="GENERAL_PAYMENT">General Payment</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Credit Account</label>
              <select
                value={creditAccount}
                onChange={(e) => setCreditAccount(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="CASH">CASH</option>
                {activeFirm && (
                  <option value={activeFirm.defaultBankName}>
                    {activeFirm.defaultBankName}
                  </option>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Narration</label>
            <textarea
              rows={2}
              required
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700">DEBIT TO Line Items</label>
              <button
                type="button"
                onClick={() =>
                  setDebitItems((prev) => [...prev, { accountHead: "", amount: 0 }])
                }
                className="text-blue-600 font-semibold hover:underline"
              >
                + Add Row
              </button>
            </div>
            {debitItems.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Account Head"
                  value={item.accountHead}
                  onChange={(e) =>
                    setDebitItems((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, accountHead: e.target.value } : r
                      )
                    )
                  }
                  className="flex-1 px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={item.amount}
                  onChange={(e) =>
                    setDebitItems((prev) =>
                      prev.map((r, i) =>
                        i === idx ? { ...r, amount: Number(e.target.value || 0) } : r
                      )
                    )
                  }
                  className="w-28 px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prepared By</label>
              <input
                type="text"
                value={preparedBy}
                onChange={(e) => setPreparedBy(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Receiver Name</label>
              <input
                type="text"
                placeholder="Driver / Pump Name"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              {saving ? "Creating..." : "Create Voucher"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
