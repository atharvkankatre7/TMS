"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, RefreshCw, X } from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import {
  formatVehiclePlate,
  formatDateDDMMYYYY,
  getRtoStatus,
  RTO_DOC_LABELS,
  RtoAlertItem,
} from "@/lib/formatters";
import { StatusBadge } from "@/components/StatusBadge";
import { RtoRenewModal } from "@/components/RtoRenewModal";

interface VehicleRecord {
  id: string;
  firmId: string;
  registrationNumber: string;
  vehicleType: string;
  ownershipType: string;
  attachedOwnerName: string | null;
  currentOdometer: number;
  fitnessExpiry: string | null;
  pucExpiry: string | null;
  insuranceExpiry: string | null;
  insurancePolicyNo: string | null;
  statePermitExpiry: string | null;
  allIndiaPermitExpiry: string | null;
  roadTaxExpiry: string | null;
  firm: { id: string; name: string };
}

const RTO_FIELDS: RtoAlertItem["docField"][] = [
  "fitnessExpiry",
  "pucExpiry",
  "insuranceExpiry",
  "statePermitExpiry",
  "allIndiaPermitExpiry",
  "roadTaxExpiry",
];

export default function FleetCompliancePage() {
  const { firms, selectedFirmId, selectedFirm } = useFirm();
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [renewAlert, setRenewAlert] = useState<RtoAlertItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/vehicles?firmId=${encodeURIComponent(selectedFirmId)}`);
      if (res.ok) setVehicles(await res.json());
    } catch (err) {
      console.error("Failed to load vehicles:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId]);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Fleet &amp; RTO Compliance
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Click any RTO document date to renew immediately{" "}
            {selectedFirm ? `• ${selectedFirm.name}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadVehicles}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        </div>
      </div>

      {/* Mobile Fleet Cards */}
      <div className="md:hidden space-y-3">
        {vehicles.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 text-center text-xs text-slate-500">
            {loading ? "Loading fleet..." : "No vehicles found."}
          </div>
        ) : (
          vehicles.map((v) => (
            <div
              key={v.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-sm font-bold text-slate-900">
                    {formatVehiclePlate(v.registrationNumber)}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {v.firm.name} &bull; {v.vehicleType === "GUEST_CAR" ? "Guest Car" : "Freight Truck"}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                  {v.currentOdometer.toLocaleString("en-IN")} km
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {RTO_FIELDS.map((field) => {
                  const val = v[field];
                  const { status, daysRemaining } = getRtoStatus(val);
                  return (
                    <button
                      key={field}
                      type="button"
                      onClick={() =>
                        setRenewAlert({
                          vehicleId: v.id,
                          registrationNumber: v.registrationNumber,
                          firmId: v.firmId,
                          firmName: v.firm.name,
                          docField: field,
                          docLabel: RTO_DOC_LABELS[field],
                          expiryDate: val,
                          daysRemaining,
                          status,
                        })
                      }
                      className="text-left p-2 rounded-lg border border-[#E2E8F0] bg-slate-50/70 hover:border-blue-400 transition space-y-1"
                    >
                      <div className="text-[10px] font-semibold text-slate-500 uppercase">
                        {RTO_DOC_LABELS[field]}
                      </div>
                      <div className="font-mono text-[11px] font-semibold text-slate-800">
                        {formatDateDDMMYYYY(val)}
                      </div>
                      <StatusBadge status={status} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Fleet Matrix */}
      <div className="hidden md:block bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-3">Vehicle No</th>
                <th className="py-3 px-3">Firm / Type</th>
                <th className="py-3 px-3 text-right">Odometer</th>
                {RTO_FIELDS.map((f) => (
                  <th key={f} className="py-3 px-3">
                    {RTO_DOC_LABELS[f]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {vehicles.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    {loading ? "Loading fleet..." : "No vehicles found."}
                  </td>
                </tr>
              ) : (
                vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">
                        {formatVehiclePlate(v.registrationNumber)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {v.ownershipType === "OWNED"
                          ? "Owned"
                          : `Attached (${v.attachedOwnerName || "Market"})`}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800">{v.firm.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {v.vehicleType === "GUEST_CAR" ? "Guest Car" : "Freight Truck"}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                      {v.currentOdometer.toLocaleString("en-IN")} km
                    </td>
                    {RTO_FIELDS.map((field) => {
                      const val = v[field];
                      const { status, daysRemaining } = getRtoStatus(val);
                      return (
                        <td key={field} className="py-3 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              setRenewAlert({
                                vehicleId: v.id,
                                registrationNumber: v.registrationNumber,
                                firmId: v.firmId,
                                firmName: v.firm.name,
                                docField: field,
                                docLabel: RTO_DOC_LABELS[field],
                                expiryDate: val,
                                daysRemaining,
                                status,
                              })
                            }
                            className="text-left group hover:bg-slate-100 p-1 -m-1 rounded transition block"
                            title="Click to renew"
                          >
                            <div className="font-mono text-[11px] text-slate-800 group-hover:text-blue-600">
                              {formatDateDDMMYYYY(val)}
                            </div>
                            <div className="mt-0.5">
                              <StatusBadge status={status} />
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RtoRenewModal
        alert={renewAlert}
        onClose={() => setRenewAlert(null)}
        onSuccess={loadVehicles}
      />

      {showAddModal && (
        <AddVehicleModal
          firms={firms}
          defaultFirmId={selectedFirmId === "ALL" ? firms[0]?.id ?? "" : selectedFirmId}
          onClose={() => setShowAddModal(false)}
          onCreated={() => {
            setShowAddModal(false);
            loadVehicles();
          }}
        />
      )}
    </div>
  );
}

function AddVehicleModal({
  firms,
  defaultFirmId,
  onClose,
  onCreated,
}: {
  firms: Array<{ id: string; name: string }>;
  defaultFirmId: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    firmId: defaultFirmId,
    registrationNumber: "",
    vehicleType: "TRUCK_FREIGHT",
    ownershipType: "OWNED",
    attachedOwnerName: "",
    currentOdometer: 0,
    fitnessExpiry: "",
    pucExpiry: "",
    insuranceExpiry: "",
    statePermitExpiry: "",
    allIndiaPermitExpiry: "",
    roadTaxExpiry: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to add vehicle");
      }
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">Add Fleet Vehicle</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Firm</label>
              <select
                value={form.firmId}
                onChange={(e) => setForm((f) => ({ ...f, firmId: e.target.value }))}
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
              <label className="block font-semibold text-slate-700 mb-1">Registration No</label>
              <input
                type="text"
                required
                placeholder="e.g. MH09GW8971"
                value={form.registrationNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, registrationNumber: e.target.value.toUpperCase() }))
                }
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Type</label>
              <select
                value={form.vehicleType}
                onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="TRUCK_FREIGHT">Freight Truck</option>
                <option value="GUEST_CAR">Guest Car</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ownership</label>
              <select
                value={form.ownershipType}
                onChange={(e) => setForm((f) => ({ ...f, ownershipType: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="OWNED">Owned</option>
                <option value="ATTACHED_MARKET">Attached / Market</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Odometer</label>
              <input
                type="number"
                value={form.currentOdometer}
                onChange={(e) =>
                  setForm((f) => ({ ...f, currentOdometer: Number(e.target.value || 0) }))
                }
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
          </div>

          {form.ownershipType === "ATTACHED_MARKET" && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Attached Owner / Transporter Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Suresh Transport Belgaum"
                value={form.attachedOwnerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, attachedOwnerName: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            {(
              [
                ["fitnessExpiry", "Fitness (FC)"],
                ["pucExpiry", "PUC Expiry"],
                ["insuranceExpiry", "Insurance Expiry"],
                ["statePermitExpiry", "State Permit"],
                ["allIndiaPermitExpiry", "All India Permit"],
                ["roadTaxExpiry", "Road Tax"],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block font-semibold text-slate-700 mb-1">{label}</label>
                <input
                  type="date"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="w-full px-2 py-1.5 border border-[#E2E8F0] rounded-lg"
                />
              </div>
            ))}
          </div>

          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2">
              {error}
            </div>
          )}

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
              {saving ? "Saving..." : "Add Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
