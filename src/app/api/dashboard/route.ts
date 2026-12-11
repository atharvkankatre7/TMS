import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRtoStatus, RTO_DOC_LABELS, RtoAlertItem } from "@/lib/formatters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firmId = searchParams.get("firmId");
    const firmFilter = firmId && firmId !== "ALL" ? { firmId } : {};

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [trips, monthlyTrips, vehicles] = await Promise.all([
      prisma.trip.findMany({
        where: firmFilter,
        include: {
          firm: true,
          client: true,
          vehicle: true,
          primaryDriver: true,
          secondaryDriver: true,
          expense: true,
        },
        orderBy: [{ tripDate: "desc" }, { serialNo: "desc" }],
      }),
      prisma.trip.findMany({
        where: {
          ...firmFilter,
          tripDate: { gte: startOfMonth },
        },
        include: { expense: true },
      }),
      prisma.vehicle.findMany({
        where: firmFilter,
        include: { firm: true },
        orderBy: { registrationNumber: "asc" },
      }),
    ]);

    const activeTrips = trips.filter((t) => t.status === "DISPATCHED" || t.status === "COMPLETED").length;

    let totalFreightBilledThisMonth = 0;
    let netFreightMarginThisMonth = 0;
    for (const t of monthlyTrips) {
      totalFreightBilledThisMonth += t.expense?.freightChargesBilled ?? 0;
      netFreightMarginThisMonth += t.expense?.freightMargin ?? 0;
    }

    let pendingReceivables = 0;
    let totalAdvancesOut = 0;
    let totalFreightBilledAll = 0;
    let totalNetMarginAll = 0;

    for (const t of trips) {
      pendingReceivables += t.expense?.balanceReceivable ?? 0;
      if (t.status !== "SETTLED") {
        totalAdvancesOut += t.expense?.vehicleAdvance ?? 0;
      }
      totalFreightBilledAll += t.expense?.freightChargesBilled ?? 0;
      totalNetMarginAll += t.expense?.freightMargin ?? 0;
    }

    const rtoFields: RtoAlertItem["docField"][] = [
      "fitnessExpiry",
      "pucExpiry",
      "insuranceExpiry",
      "statePermitExpiry",
      "allIndiaPermitExpiry",
      "roadTaxExpiry",
    ];

    const rtoAlerts: RtoAlertItem[] = [];
    for (const v of vehicles) {
      for (const field of rtoFields) {
        const exp = v[field];
        const { status, daysRemaining } = getRtoStatus(exp, now);
        if (status === "EXPIRED" || status === "EXPIRING_SOON") {
          rtoAlerts.push({
            vehicleId: v.id,
            registrationNumber: v.registrationNumber,
            firmId: v.firmId,
            firmName: v.firm.name,
            docField: field,
            docLabel: RTO_DOC_LABELS[field],
            expiryDate: exp ? exp.toISOString() : null,
            daysRemaining,
            status,
          });
        }
      }
    }

    rtoAlerts.sort((a, b) => (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999));

    return NextResponse.json({
      kpis: {
        activeTrips,
        totalTrips: trips.length,
        totalFreightBilledThisMonth,
        netFreightMarginThisMonth,
        totalFreightBilledAll,
        totalNetMarginAll,
        pendingReceivables,
        totalAdvancesOut,
      },
      rtoAlerts,
      recentTrips: trips.slice(0, 6),
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
