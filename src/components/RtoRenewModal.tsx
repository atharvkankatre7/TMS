"use client";

import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import { formatVehiclePlate, RtoAlertItem } from "@/lib/formatters";

interface RtoRenewModalProps {
  alert: RtoAlertItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function RtoRenewModal({ alert, onClose, onSuccess }: RtoRenewModalProps) {
  const defaultNextYear = new Date();
  defaultNextYear.setFullYear(defaultNextYear.getFullYear() + 1);

  const [newExpiryDate, setNewExpiryDate] = useState(
    defaultNextYear.toISOString().split("T")[0]
  );
  const [insurancePolicyNo, setInsurancePolicyNo] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!alert) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/vehicles/${alert.vehicleId}/renew`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docField: alert.docField,
          newExpiryDate,
          insurancePolicyNo:
            alert.docField === "insuranceExpiry" ? insurancePolicyNo : undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to renew document");
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Renew {alert.docLabel}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-slate-50 border border-[#E2E8F0] rounded-lg p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500">Vehicle:</span>
              <span className="font-mono font-semibold text-slate-900">
                {formatVehiclePlate(alert.registrationNumber)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Firm:</span>
              <span className="font-medium text-slate-800">{alert.firmName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Document:</span>
              <span className="font-medium text-slate-800">{alert.docLabel}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Expiry Date
            </label>
            <input
              type="date"
              required
              value={newExpiryDate}
              onChange={(e) => setNewExpiryDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {alert.docField === "insuranceExpiry" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Policy Number (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. HDFC-ERGO-2027-001"
                value={insurancePolicyNo}
                onChange={(e) => setInsurancePolicyNo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-md p-2">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Renewal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
