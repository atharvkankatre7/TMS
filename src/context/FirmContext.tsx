"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";

export interface Firm {
  id: string;
  name: string;
  address: string;
  phoneNumbers: string;
  defaultBankName: string;
  voucherPrefix: string;
}

interface FirmContextValue {
  firms: Firm[];
  selectedFirmId: string; // "ALL" or firm.id
  selectedFirm: Firm | null;
  setSelectedFirmId: (id: string) => void;
  loadingFirms: boolean;
  refreshFirms: () => Promise<void>;
}

const FirmContext = createContext<FirmContextValue>({
  firms: [],
  selectedFirmId: "ALL",
  selectedFirm: null,
  setSelectedFirmId: () => {},
  loadingFirms: true,
  refreshFirms: async () => {},
});

export function FirmProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [firms, setFirms] = useState<Firm[]>([]);
  const [selectedFirmId, setSelectedFirmIdState] = useState<string>("ALL");
  const [loadingFirms, setLoadingFirms] = useState(true);

  const refreshFirms = useCallback(async () => {
    if (pathname === "/login") {
      setLoadingFirms(false);
      return;
    }
    try {
      const res = await fetch("/api/firms");
      if (res.ok) {
        const data: Firm[] = await res.json();
        setFirms(data);
      }
    } catch (err) {
      console.error("Failed to fetch firms:", err);
    } finally {
      setLoadingFirms(false);
    }
  }, [pathname]);

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("tms_selected_firm_id") : null;
    if (saved) setSelectedFirmIdState(saved);
    refreshFirms();
  }, [refreshFirms]);

  const setSelectedFirmId = (id: string) => {
    setSelectedFirmIdState(id);
    if (typeof window !== "undefined") {
      localStorage.setItem("tms_selected_firm_id", id);
    }
  };

  const selectedFirm =
    selectedFirmId === "ALL" ? null : firms.find((f) => f.id === selectedFirmId) ?? null;

  return (
    <FirmContext.Provider
      value={{
        firms,
        selectedFirmId,
        selectedFirm,
        setSelectedFirmId,
        loadingFirms,
        refreshFirms,
      }}
    >
      {children}
    </FirmContext.Provider>
  );
}

export function useFirm() {
  return useContext(FirmContext);
}
