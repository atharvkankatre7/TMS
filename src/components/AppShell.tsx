"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  ReceiptIndianRupee,
  Printer,
  Truck,
  Users,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
  Building2,
  Landmark,
  LogOut,
} from "lucide-react";
import { useFirm } from "@/context/FirmContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard & Alerts", icon: LayoutDashboard },
  { href: "/dispatch", label: "Daily Dispatch Register", icon: ClipboardList },
  { href: "/expenses", label: "Trip Expenses & Settlements", icon: ReceiptIndianRupee },
  { href: "/vouchers", label: "Payment Vouchers (Print/PDF)", icon: Printer },
  { href: "/fleet", label: "Fleet & RTO Compliance", icon: Truck },
  { href: "/masters", label: "Drivers & Clients Master", icon: Users },
  { href: "/reports", label: "Reports & CSV Export", icon: BarChart3 },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const { firms, selectedFirmId, selectedFirm, setSelectedFirmId } = useFirm();

  const isBarePage = pathname?.endsWith("/print") || pathname === "/login";

  if (isBarePage) {
    return <div className="min-h-screen bg-white text-slate-900">{children}</div>;
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Left Sidebar */}
      <aside
        className={`no-print shrink-0 bg-[#1E293B] text-slate-100 border-r border-slate-800 flex flex-col transition-all duration-200 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <div
          className={`border-b border-slate-700/70 bg-slate-900/40 flex items-center justify-between gap-2 ${
            collapsed ? "h-14 px-2.5" : "py-3.5 px-3"
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src="/logo.png"
              alt="Harshad & Yogesh Roadlines Logo"
              className={`rounded-full object-contain shrink-0 drop-shadow-md transition-all ${
                collapsed ? "w-10 h-10" : "w-14 h-14"
              }`}
            />
            {!collapsed && (
              <div className="truncate">
                <div className="text-sm font-extrabold tracking-tight text-white truncate leading-tight">
                  Harshad &amp; Yogesh
                </div>
                <div className="text-[11px] text-amber-400 uppercase tracking-wider font-bold truncate mt-0.5">
                  Roadlines
                </div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-700/60 transition shrink-0 self-start"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {!collapsed && (
          <div className="p-3 border-t border-slate-700/70 text-[11px] text-slate-400 space-y-1">
            <div className="font-medium text-slate-300">Active Context</div>
            <div>{selectedFirm ? selectedFirm.name : "All Firms Combined"}</div>
            {selectedFirm && (
              <div className="text-blue-300 font-mono">{selectedFirm.defaultBankName}</div>
            )}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar with Global Firm Switcher */}
        <header className="no-print h-14 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <Building2 className="w-4 h-4 text-slate-500 shrink-0 hidden sm:block" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 hidden md:inline">
              Firm Switcher:
            </span>
            <div
              role="group"
              aria-label="Global Firm Switcher"
              className="inline-flex items-center bg-slate-100 p-1 rounded-lg border border-[#E2E8F0]"
            >
              <button
                type="button"
                onClick={() => setSelectedFirmId("ALL")}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                  selectedFirmId === "ALL"
                    ? "bg-[#1E293B] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                All Firms
              </button>
              {firms.map((firm) => (
                <button
                  key={firm.id}
                  type="button"
                  onClick={() => setSelectedFirmId(firm.id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    selectedFirmId === firm.id
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {firm.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {selectedFirm ? (
              <div className="flex items-center gap-2 text-xs bg-blue-50 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-md font-medium">
                <Landmark className="w-3.5 h-3.5" />
                <span>{selectedFirm.defaultBankName}</span>
                <span className="text-blue-400">|</span>
                <span className="font-mono">{selectedFirm.voucherPrefix}</span>
              </div>
            ) : (
              <div className="text-xs text-slate-500 hidden sm:block">
                Harshad (Federal Bank) &bull; Yogesh (ICICI Bank)
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-[#E2E8F0] transition"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
