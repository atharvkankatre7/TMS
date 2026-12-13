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
  Menu,
  X,
} from "lucide-react";
import { useFirm } from "@/context/FirmContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard & Alerts", shortLabel: "Dashboard", icon: LayoutDashboard },
  { href: "/dispatch", label: "Daily Dispatch Register", shortLabel: "Dispatch", icon: ClipboardList },
  { href: "/expenses", label: "Trip Expenses & Settlements", shortLabel: "Expenses", icon: ReceiptIndianRupee },
  { href: "/vouchers", label: "Payment Vouchers (Print/PDF)", shortLabel: "Vouchers", icon: Printer },
  { href: "/fleet", label: "Fleet & RTO Compliance", shortLabel: "Fleet", icon: Truck },
  { href: "/masters", label: "Drivers & Clients Master", shortLabel: "Masters", icon: Users },
  { href: "/reports", label: "Reports & CSV Export", shortLabel: "Reports", icon: BarChart3 },
];

const MOBILE_BOTTOM_TABS = NAV_ITEMS.slice(0, 4);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { firms, selectedFirmId, selectedFirm, setSelectedFirmId } = useFirm();

  const isBarePage = pathname?.endsWith("/print") || pathname === "/login";

  if (isBarePage) {
    return <div className="min-h-screen bg-white text-slate-900">{children}</div>;
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMobileMenuOpen(false);
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Desktop Left Sidebar (hidden on mobile/tablet) */}
      <aside
        className={`no-print hidden lg:flex shrink-0 bg-[#1E293B] text-slate-100 border-r border-slate-800 flex-col transition-all duration-200 ${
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

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#1E293B] text-slate-100 h-full flex flex-col shadow-2xl z-10">
            <div className="p-4 border-b border-slate-700/70 bg-slate-900/40 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 overflow-hidden">
                <img
                  src="/logo.png"
                  alt="Harshad & Yogesh Roadlines"
                  className="w-12 h-12 rounded-full object-contain shrink-0 drop-shadow-md"
                />
                <div className="truncate">
                  <div className="text-sm font-extrabold text-white truncate leading-tight">
                    Harshad &amp; Yogesh
                  </div>
                  <div className="text-[11px] text-amber-400 uppercase tracking-wider font-bold mt-0.5">
                    Roadlines
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-3 border-t border-slate-700/70">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/30"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="no-print bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
          {/* Desktop Navbar */}
          <div className="hidden lg:flex h-14 px-6 items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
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
                <div className="text-xs text-slate-500">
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
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile Navbar + Compact Firm Switcher Bar */}
          <div className="lg:hidden">
            <div className="h-14 px-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <img
                  src="/logo.png"
                  alt="Harshad & Yogesh Roadlines"
                  className="w-9 h-9 rounded-full object-contain shrink-0"
                />
                <div className="truncate">
                  <div className="text-xs font-extrabold text-slate-900 truncate leading-tight">
                    Harshad &amp; Yogesh
                  </div>
                  <div className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                    Roadlines
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {selectedFirm && (
                  <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-md">
                    {selectedFirm.defaultBankName.replace(" BANK", "")}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 border border-[#E2E8F0]"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mobile Firm Switcher Row */}
            <div className="px-3 pb-2.5 pt-0.5 flex items-center gap-1.5">
              <div
                role="group"
                aria-label="Mobile Firm Switcher"
                className="grid grid-cols-3 w-full bg-slate-100 p-1 rounded-lg border border-[#E2E8F0] gap-1"
              >
                <button
                  type="button"
                  onClick={() => setSelectedFirmId("ALL")}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-semibold truncate transition ${
                    selectedFirmId === "ALL"
                      ? "bg-[#1E293B] text-white shadow-2xs"
                      : "text-slate-600"
                  }`}
                >
                  All Firms
                </button>
                {firms.map((firm) => (
                  <button
                    key={firm.id}
                    type="button"
                    onClick={() => setSelectedFirmId(firm.id)}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-semibold truncate transition ${
                      selectedFirmId === firm.id
                        ? "bg-blue-600 text-white shadow-2xs"
                        : "text-slate-600"
                    }`}
                  >
                    {firm.name.replace(" Roadlines", "")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-4 lg:p-6 pb-24 lg:pb-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] grid grid-cols-5 h-16 px-1 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
      >
        {MOBILE_BOTTOM_TABS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
                active ? "text-blue-600" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
            pathname?.startsWith("/fleet") ||
            pathname?.startsWith("/masters") ||
            pathname?.startsWith("/reports")
              ? "text-blue-600"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
