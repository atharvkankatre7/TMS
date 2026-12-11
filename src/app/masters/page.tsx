"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Users, Building, X } from "lucide-react";
import { formatINR, formatDateDDMMYYYY } from "@/lib/formatters";

interface DriverRecord {
  id: string;
  name: string;
  phone: string | null;
  licenseNumber: string | null;
  licenseExpiry: string | null;
  defaultTripAllowance: number;
}

interface ClientRecord {
  id: string;
  companyName: string;
  plantLocation: string;
  standardFreightRate: number;
  extraKmRate: number;
}

export default function MastersPage() {
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);

  const loadMasters = useCallback(async () => {
    const [dRes, cRes] = await Promise.all([fetch("/api/drivers"), fetch("/api/clients")]);
    if (dRes.ok) setDrivers(await dRes.json());
    if (cRes.ok) setClients(await cRes.json());
  }, []);

  useEffect(() => {
    loadMasters();
  }, [loadMasters]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Drivers &amp; Clients Master</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Manage driver licenses, default allowances, and client plant freight rates
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drivers Panel */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Drivers ({drivers.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowDriverModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Driver
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-slate-500 font-semibold uppercase text-[11px]">
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-4">Phone</th>
                  <th className="py-2.5 px-4">License &amp; Expiry</th>
                  <th className="py-2.5 px-4 text-right">Default Allowance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{d.name}</td>
                    <td className="py-2.5 px-4 font-mono text-slate-600">{d.phone || "-"}</td>
                    <td className="py-2.5 px-4">
                      <div className="font-mono text-[11px] text-slate-800">
                        {d.licenseNumber || "-"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Exp: {formatDateDDMMYYYY(d.licenseExpiry)}
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-800">
                      {formatINR(d.defaultTripAllowance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clients Panel */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Clients &amp; Plants ({clients.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowClientModal(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Client
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-slate-50/70 text-slate-500 font-semibold uppercase text-[11px]">
                  <th className="py-2.5 px-4">Company</th>
                  <th className="py-2.5 px-4">Plant Location</th>
                  <th className="py-2.5 px-4 text-right">Std Freight Rate</th>
                  <th className="py-2.5 px-4 text-right">Extra KM Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {c.companyName}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{c.plantLocation}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-800">
                      {formatINR(c.standardFreightRate)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                      {formatINR(c.extraKmRate)}/km
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showDriverModal && (
        <AddDriverModal
          onClose={() => setShowDriverModal(false)}
          onCreated={() => {
            setShowDriverModal(false);
            loadMasters();
          }}
        />
      )}

      {showClientModal && (
        <AddClientModal
          onClose={() => setShowClientModal(false)}
          onCreated={() => {
            setShowClientModal(false);
            loadMasters();
          }}
        />
      )}
    </div>
  );
}

function AddDriverModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseExpiry, setLicenseExpiry] = useState("");
  const [defaultTripAllowance, setDefaultTripAllowance] = useState(2000);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          licenseNumber,
          licenseExpiry: licenseExpiry || null,
          defaultTripAllowance,
        }),
      });
      if (res.ok) onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">Add Driver</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Driver Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Allowance (₹)</label>
              <input
                type="number"
                value={defaultTripAllowance}
                onChange={(e) => setDefaultTripAllowance(Number(e.target.value || 0))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">License No</label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">License Expiry</label>
              <input
                type="date"
                value={licenseExpiry}
                onChange={(e) => setLicenseExpiry(e.target.value)}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 font-semibold bg-blue-600 text-white rounded-lg"
            >
              {saving ? "Saving..." : "Save Driver"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddClientModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [companyName, setCompanyName] = useState("");
  const [plantLocation, setPlantLocation] = useState("");
  const [standardFreightRate, setStandardFreightRate] = useState(0);
  const [extraKmRate, setExtraKmRate] = useState(18);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          plantLocation,
          standardFreightRate,
          extraKmRate,
        }),
      });
      if (res.ok) onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">Add Client Plant</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company Name</label>
            <input
              type="text"
              required
              placeholder="e.g. TVS Motor Company"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Plant Location</label>
            <input
              type="text"
              required
              placeholder="e.g. Bangalore"
              value={plantLocation}
              onChange={(e) => setPlantLocation(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Std Freight Rate (₹)</label>
              <input
                type="number"
                value={standardFreightRate}
                onChange={(e) => setStandardFreightRate(Number(e.target.value || 0))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Extra KM Rate (₹)</label>
              <input
                type="number"
                value={extraKmRate}
                onChange={(e) => setExtraKmRate(Number(e.target.value || 0))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 font-semibold bg-blue-600 text-white rounded-lg"
            >
              {saving ? "Saving..." : "Save Client"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
