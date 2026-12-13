"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ReceiptIndianRupee,
  Printer,
  Truck,
  Car,
  X,
} from "lucide-react";
import { useFirm } from "@/context/FirmContext";
import {
  formatINR,
  formatVehiclePlate,
  formatDateDDMMYYYY,
} from "@/lib/formatters";
import { StatusBadge } from "@/components/StatusBadge";
import { TripExpenseDrawer, TripRecord } from "@/components/TripExpenseDrawer";

interface VehicleOption {
  id: string;
  firmId: string;
  registrationNumber: string;
  vehicleType: string;
  currentOdometer: number;
}
interface DriverOption {
  id: string;
  name: string;
  defaultTripAllowance: number;
}
interface ClientOption {
  id: string;
  companyName: string;
  plantLocation: string;
  standardFreightRate: number;
}

export default function DispatchRegisterPage() {
  const { firms, selectedFirmId, selectedFirm } = useFirm();
  const [activeTab, setActiveTab] = useState<"FREIGHT" | "GUEST_AND_SPECIAL">("FREIGHT");
  const [trips, setTrips] = useState<TripRecord[]>([]);
  const [vehicles, setVehicles] = useState<VehicleOption[]>([]);
  const [drivers, setDrivers] = useState<DriverOption[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [selectedTripForExpense, setSelectedTripForExpense] = useState<TripRecord | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tripsRes, vehRes, drvRes, cliRes] = await Promise.all([
        fetch(
          `/api/trips?firmId=${encodeURIComponent(selectedFirmId)}&category=${activeTab}&status=${statusFilter}`
        ),
        fetch(`/api/vehicles?firmId=${encodeURIComponent(selectedFirmId)}`),
        fetch("/api/drivers"),
        fetch("/api/clients"),
      ]);
      if (tripsRes.ok) setTrips(await tripsRes.json());
      if (vehRes.ok) setVehicles(await vehRes.json());
      if (drvRes.ok) setDrivers(await drvRes.json());
      if (cliRes.ok) setClients(await cliRes.json());
    } catch (err) {
      console.error("Failed to load dispatch data:", err);
    } finally {
      setLoading(false);
    }
  }, [selectedFirmId, activeTab, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTrips = trips.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.vehicle.registrationNumber.toLowerCase().includes(q) ||
      t.client.companyName.toLowerCase().includes(q) ||
      t.destination.toLowerCase().includes(q) ||
      t.primaryDriver.name.toLowerCase().includes(q) ||
      (t.guestName ?? "").toLowerCase().includes(q) ||
      (t.lrNumber ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Daily Dispatch Register</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Unified Freight &amp; Guest Car Ledger{" "}
            {selectedFirm ? `• ${selectedFirm.name}` : "• All Firms"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
        >
          <Plus className="w-4 h-4" />
          New {activeTab === "FREIGHT" ? "Freight Trip" : "Guest Car Trip"}
        </button>
      </div>

      {/* 2-Tab View & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#E2E8F0]">
        <div className="grid grid-cols-2 md:inline-flex bg-slate-100 p-1 rounded-lg border border-[#E2E8F0] gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("FREIGHT")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 md:py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === "FREIGHT"
                ? "bg-[#1E293B] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Truck className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Freight Ledger</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("GUEST_AND_SPECIAL")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 md:py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === "GUEST_AND_SPECIAL"
                ? "bg-[#1E293B] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Car className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Guest Car Ledger</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 justify-end">
          <div className="relative flex-1 md:max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vehicle, client, driver..."
              className="w-full pl-8 pr-3 py-2 md:py-1.5 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 md:py-1.5 text-xs border border-[#E2E8F0] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Status</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="COMPLETED">Completed</option>
            <option value="BILLED">Billed</option>
            <option value="SETTLED">Settled</option>
          </select>
        </div>
      </div>

      {/* Mobile Card List (md:hidden) */}
      <div className="md:hidden space-y-3">
        {filteredTrips.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 text-center text-xs text-slate-500">
            {loading ? "Loading trips..." : "No trips found."}
          </div>
        ) : (
          filteredTrips.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      #{t.serialNo}
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-900">
                      {formatVehiclePlate(t.vehicle.registrationNumber)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {t.firm.name} &bull; {formatDateDDMMYYYY(t.tripDate)}
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </div>

              <div className="bg-slate-50 rounded-lg p-2.5 border border-[#E2E8F0] space-y-1">
                <div className="text-xs font-bold text-slate-900">
                  {activeTab === "FREIGHT"
                    ? `${t.client.companyName} (${t.client.plantLocation})`
                    : t.guestName || "Guest Duty"}
                </div>
                <div className="text-[11px] text-slate-600">
                  {t.origin} → {t.destination}
                  {t.lrNumber ? ` • LR: ${t.lrNumber}` : ""}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50/70 rounded-lg px-2.5 py-1.5 border border-[#E2E8F0]">
                  <span className="text-[10px] text-slate-500 block">Advance</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatINR(t.expense?.vehicleAdvance)}
                  </span>
                </div>
                {activeTab === "FREIGHT" ? (
                  <div className="bg-slate-50/70 rounded-lg px-2.5 py-1.5 border border-[#E2E8F0]">
                    <span className="text-[10px] text-slate-500 block">Units / Load</span>
                    <span className="font-mono font-bold text-slate-900">
                      {t.loadUnitCount ?? "-"}
                    </span>
                  </div>
                ) : (
                  <div className="bg-slate-50/70 rounded-lg px-2.5 py-1.5 border border-[#E2E8F0]">
                    <span className="text-[10px] text-slate-500 block">Odometer / KM</span>
                    <span className="font-mono font-bold text-blue-700">
                      {t.totalKm ?? 0} KM
                    </span>
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-700">
                <span className="text-slate-500">Driver: </span>
                <span className="font-semibold">{t.primaryDriver.name}</span>
                {t.secondaryDriver && (
                  <span>
                    {" "}
                    + {t.secondaryDriverShare === 0.5 ? "1/2 " : `${t.secondaryDriverShare} `}
                    {t.secondaryDriver.name}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTripForExpense(t)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <ReceiptIndianRupee className="w-3.5 h-3.5" />
                  Log Expenses
                </button>
                {t.vouchers && t.vouchers.length > 0 && (
                  <Link
                    href={`/vouchers/${t.vouchers[0].id}/print`}
                    target="_blank"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 border border-[#E2E8F0]"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Ledger Table (hidden on mobile) */}
      <div className="hidden md:block bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          {activeTab === "FREIGHT" ? (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3">Sr. No</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Client &amp; Destination</th>
                  <th className="py-3 px-3">Vehicle No</th>
                  <th className="py-3 px-3 text-right">Advance</th>
                  <th className="py-3 px-3 text-center">Units / Load</th>
                  <th className="py-3 px-3">Drivers</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredTrips.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      {loading ? "Loading freight trips..." : "No freight trips found."}
                    </td>
                  </tr>
                ) : (
                  filteredTrips.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-mono font-semibold text-slate-700">
                        #{t.serialNo}
                        <div className="text-[10px] text-slate-400 font-sans">
                          {t.firm.name.split(" ")[0]}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {formatDateDDMMYYYY(t.tripDate)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">
                          {t.client.companyName} ({t.client.plantLocation})
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.origin} → {t.destination}
                          {t.lrNumber ? ` • LR: ${t.lrNumber}` : ""}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatVehiclePlate(t.vehicle.registrationNumber)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-800 whitespace-nowrap">
                        {formatINR(t.expense?.vehicleAdvance)}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-semibold text-slate-800">
                        {t.loadUnitCount ?? "-"}
                      </td>
                      <td className="py-3 px-3 text-slate-800">
                        <span className="font-medium">{t.primaryDriver.name}</span>
                        {t.secondaryDriver && (
                          <span className="text-slate-600">
                            {" "}
                            +{" "}
                            {t.secondaryDriverShare === 0.5
                              ? "1/2 "
                              : `${t.secondaryDriverShare} `}
                            {t.secondaryDriver.name}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTripForExpense(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                        >
                          <ReceiptIndianRupee className="w-3 h-3" />
                          Log Expenses
                        </button>
                        {t.vouchers && t.vouchers.length > 0 && (
                          <Link
                            href={`/vouchers/${t.vouchers[0].id}/print`}
                            target="_blank"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
                          >
                            <Printer className="w-3 h-3" />
                            Print
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-3">Sr. No</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Guest / Purpose</th>
                  <th className="py-3 px-3">Route &amp; Trip Type</th>
                  <th className="py-3 px-3">Vehicle No</th>
                  <th className="py-3 px-3 text-right">Advance</th>
                  <th className="py-3 px-3">Odometer (Open → Close / KM)</th>
                  <th className="py-3 px-3">Extra Running</th>
                  <th className="py-3 px-3">Driver</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredTrips.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-500">
                      {loading ? "Loading guest car trips..." : "No guest car trips found."}
                    </td>
                  </tr>
                ) : (
                  filteredTrips.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-mono font-semibold text-slate-700">
                        #{t.serialNo}
                        <div className="text-[10px] text-slate-400 font-sans">
                          {t.firm.name.split(" ")[0]}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {formatDateDDMMYYYY(t.tripDate)}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">
                          {t.guestName || "Guest Duty"}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.client.companyName} ({t.client.plantLocation})
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800">
                          {t.origin} → {t.destination}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {t.tripType.replace(/_/g, " ")} ({t.noOfDays}d)
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatVehiclePlate(t.vehicle.registrationNumber)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-800">
                        {formatINR(t.expense?.vehicleAdvance)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                        {t.openingOdometer ?? "-"} → {t.closingOdometer ?? "-"}
                        <div className="text-[11px] font-bold text-blue-700">
                          Total: {t.totalKm ?? 0} KM
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {t.extraRunningKm ? (
                          <div>
                            <span className="font-mono font-semibold text-slate-800">
                              +{t.extraRunningKm} km ({formatINR(t.extraRunningCharges)})
                            </span>
                            {t.extraRunningRemarks && (
                              <div className="text-[11px] text-slate-500 max-w-[180px] truncate">
                                {t.extraRunningRemarks}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-800">
                        {t.primaryDriver.name}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTripForExpense(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                        >
                          <ReceiptIndianRupee className="w-3 h-3" />
                          Expenses
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Expense Drawer */}
      <TripExpenseDrawer
        trip={selectedTripForExpense}
        onClose={() => setSelectedTripForExpense(null)}
        onSaved={loadData}
      />

      {/* New Trip Modal */}
      {showNewModal && (
        <NewTripModal
          defaultCategory={activeTab === "FREIGHT" ? "FREIGHT" : "GUEST_CAR"}
          firms={firms}
          defaultFirmId={selectedFirmId === "ALL" ? firms[0]?.id ?? "" : selectedFirmId}
          vehicles={vehicles}
          drivers={drivers}
          clients={clients}
          onClose={() => setShowNewModal(false)}
          onCreated={() => {
            setShowNewModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}

function NewTripModal({
  defaultCategory,
  firms,
  defaultFirmId,
  vehicles,
  drivers,
  clients,
  onClose,
  onCreated,
}: {
  defaultCategory: "FREIGHT" | "GUEST_CAR";
  firms: Array<{ id: string; name: string }>;
  defaultFirmId: string;
  vehicles: VehicleOption[];
  drivers: DriverOption[];
  clients: ClientOption[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    firmId: defaultFirmId,
    tripDate: new Date().toISOString().split("T")[0],
    tripCategory: defaultCategory as string,
    clientId: clients[0]?.id ?? "",
    origin: defaultCategory === "FREIGHT" ? "Jaysingpur" : "Saroj",
    destination: "",
    tripType: defaultCategory === "FREIGHT" ? "ONE_WAY" : "UP_AND_DOWN",
    noOfDays: 1,
    vehicleId: vehicles[0]?.id ?? "",
    primaryDriverId: drivers[0]?.id ?? "",
    secondaryDriverId: "",
    secondaryDriverShare: 0.5,
    loadUnitCount: "",
    lrNumber: "",
    guestName: "",
    openingOdometer: "",
    closingOdometer: "",
    extraRunningKm: "",
    extraRunningCharges: "",
    extraRunningRemarks: "",
    vehicleAdvance: 0,
    freightChargesBilled: clients[0]?.standardFreightRate ?? 0,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalKmPreview =
    form.openingOdometer !== "" && form.closingOdometer !== ""
      ? Math.max(0, Number(form.closingOdometer) - Number(form.openingOdometer))
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          secondaryDriverId: form.secondaryDriverId || null,
          loadUnitCount: form.loadUnitCount ? Number(form.loadUnitCount) : null,
          openingOdometer: form.openingOdometer ? Number(form.openingOdometer) : null,
          closingOdometer: form.closingOdometer ? Number(form.closingOdometer) : null,
          extraRunningKm: form.extraRunningKm ? Number(form.extraRunningKm) : null,
          extraRunningCharges: form.extraRunningCharges
            ? Number(form.extraRunningCharges)
            : null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create trip");
      }
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const isGuest = form.tripCategory !== "FREIGHT";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-2xl w-full max-w-2xl overflow-hidden my-6">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50">
          <h3 className="text-sm font-bold text-slate-900">
            Log New {isGuest ? "Guest / Special Car" : "Freight"} Trip
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Firm</label>
              <select
                required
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
              <label className="block font-semibold text-slate-700 mb-1">Trip Date</label>
              <input
                type="date"
                required
                value={form.tripDate}
                onChange={(e) => setForm((f) => ({ ...f, tripDate: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={form.tripCategory}
                onChange={(e) => setForm((f) => ({ ...f, tripCategory: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="FREIGHT">FREIGHT</option>
                <option value="GUEST_CAR">GUEST CAR</option>
                <option value="SPECIAL_DUTY">SPECIAL DUTY</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Client</label>
              <select
                required
                value={form.clientId}
                onChange={(e) => {
                  const cli = clients.find((c) => c.id === e.target.value);
                  setForm((f) => ({
                    ...f,
                    clientId: e.target.value,
                    freightChargesBilled: cli?.standardFreightRate ?? f.freightChargesBilled,
                  }));
                }}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} ({c.plantLocation})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Origin</label>
              <input
                type="text"
                required
                value={form.origin}
                onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Destination</label>
              <input
                type="text"
                required
                placeholder="e.g. Bangalore (Hosur)"
                value={form.destination}
                onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vehicle</label>
              <select
                required
                value={form.vehicleId}
                onChange={(e) => setForm((f) => ({ ...f, vehicleId: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {formatVehiclePlate(v.registrationNumber)} ({v.vehicleType === "GUEST_CAR" ? "Car" : "Truck"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Driver</label>
              <select
                required
                value={form.primaryDriverId}
                onChange={(e) => setForm((f) => ({ ...f, primaryDriverId: e.target.value }))}
                className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
              >
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                2nd Driver (Optional Split)
              </label>
              <div className="flex gap-1.5">
                <select
                  value={form.secondaryDriverId}
                  onChange={(e) => setForm((f) => ({ ...f, secondaryDriverId: e.target.value }))}
                  className="flex-1 px-2 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                >
                  <option value="">None</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                {form.secondaryDriverId && (
                  <select
                    value={form.secondaryDriverShare}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, secondaryDriverShare: Number(e.target.value) }))
                    }
                    className="w-16 px-1.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value={0.5}>1/2</option>
                    <option value={1}>1.0</option>
                  </select>
                )}
              </div>
            </div>
          </div>

          {!isGuest ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-[#E2E8F0]">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Units / Load</label>
                <input
                  type="number"
                  placeholder="e.g. 12"
                  value={form.loadUnitCount}
                  onChange={(e) => setForm((f) => ({ ...f, loadUnitCount: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">LR Number</label>
                <input
                  type="text"
                  placeholder="e.g. HR-LR-1045"
                  value={form.lrNumber}
                  onChange={(e) => setForm((f) => ({ ...f, lrNumber: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Advance (₹)</label>
                <input
                  type="number"
                  value={form.vehicleAdvance}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, vehicleAdvance: Number(e.target.value || 0) }))
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Billed Freight (₹)</label>
                <input
                  type="number"
                  value={form.freightChargesBilled}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, freightChargesBilled: Number(e.target.value || 0) }))
                  }
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-[#E2E8F0]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Guest Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Kinikar Sir / Deepak Magdum"
                    value={form.guestName}
                    onChange={(e) => setForm((f) => ({ ...f, guestName: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Trip Type</label>
                  <select
                    value={form.tripType}
                    onChange={(e) => setForm((f) => ({ ...f, tripType: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    <option value="ONE_WAY">ONE WAY</option>
                    <option value="UP_AND_DOWN">UP &amp; DOWN</option>
                    <option value="MULTI_DAY">MULTI DAY</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">No. of Days</label>
                  <input
                    type="number"
                    min="1"
                    value={form.noOfDays}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, noOfDays: Number(e.target.value || 1) }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Open Odometer</label>
                  <input
                    type="number"
                    value={form.openingOdometer}
                    onChange={(e) => setForm((f) => ({ ...f, openingOdometer: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Close Odometer</label>
                  <input
                    type="number"
                    value={form.closingOdometer}
                    onChange={(e) => setForm((f) => ({ ...f, closingOdometer: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total KM (Auto)</label>
                  <div className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-slate-100 font-mono font-bold text-blue-700">
                    {totalKmPreview} KM
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Advance (₹)</label>
                  <input
                    type="number"
                    value={form.vehicleAdvance}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, vehicleAdvance: Number(e.target.value || 0) }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Extra Running KM</label>
                  <input
                    type="number"
                    value={form.extraRunningKm}
                    onChange={(e) => setForm((f) => ({ ...f, extraRunningKm: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Extra Charges (₹)</label>
                  <input
                    type="number"
                    value={form.extraRunningCharges}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, extraRunningCharges: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Extra Remarks</label>
                  <input
                    type="text"
                    placeholder="e.g. Gokul Shirgaon to Mahalaxmi"
                    value={form.extraRunningRemarks}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, extraRunningRemarks: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>
          )}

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
              className="px-4 py-2 font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Trip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
