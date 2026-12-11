import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firmId = searchParams.get("firmId");
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const where: Record<string, unknown> = {};
    if (firmId && firmId !== "ALL") where.firmId = firmId;
    if (from || to) {
      const dateFilter: Record<string, Date> = {};
      if (from) dateFilter.gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        dateFilter.lte = end;
      }
      where.tripDate = dateFilter;
    }

    const trips = await prisma.trip.findMany({
      where,
      include: {
        firm: true,
        client: true,
        vehicle: true,
        expense: true,
      },
      orderBy: { tripDate: "desc" },
    });

    const clientMap = new Map<
      string,
      {
        clientKey: string;
        companyName: string;
        plantLocation: string;
        tripCount: number;
        totalBilled: number;
        totalExpense: number;
        totalMargin: number;
        totalPaid: number;
        balanceReceivable: number;
      }
    >();

    const vehicleMap = new Map<
      string,
      {
        vehicleId: string;
        registrationNumber: string;
        vehicleType: string;
        firmName: string;
        tripCount: number;
        totalBilled: number;
        totalDiesel: number;
        totalExpense: number;
        totalMargin: number;
      }
    >();

    for (const t of trips) {
      const billed = t.expense?.freightChargesBilled ?? 0;
      const exp = t.expense?.totalTripExpense ?? 0;
      const margin = t.expense?.freightMargin ?? 0;
      const paid = t.expense?.freightPaidAmount ?? 0;
      const bal = t.expense?.balanceReceivable ?? 0;
      const diesel = (t.expense?.dieselExp1 ?? 0) + (t.expense?.dieselExp2 ?? 0);

      const cKey = t.clientId;
      const cEntry = clientMap.get(cKey) ?? {
        clientKey: cKey,
        companyName: t.client.companyName,
        plantLocation: t.client.plantLocation,
        tripCount: 0,
        totalBilled: 0,
        totalExpense: 0,
        totalMargin: 0,
        totalPaid: 0,
        balanceReceivable: 0,
      };
      cEntry.tripCount += 1;
      cEntry.totalBilled += billed;
      cEntry.totalExpense += exp;
      cEntry.totalMargin += margin;
      cEntry.totalPaid += paid;
      cEntry.balanceReceivable += bal;
      clientMap.set(cKey, cEntry);

      const vKey = t.vehicleId;
      const vEntry = vehicleMap.get(vKey) ?? {
        vehicleId: vKey,
        registrationNumber: t.vehicle.registrationNumber,
        vehicleType: t.vehicle.vehicleType,
        firmName: t.firm.name,
        tripCount: 0,
        totalBilled: 0,
        totalDiesel: 0,
        totalExpense: 0,
        totalMargin: 0,
      };
      vEntry.tripCount += 1;
      vEntry.totalBilled += billed;
      vEntry.totalDiesel += diesel;
      vEntry.totalExpense += exp;
      vEntry.totalMargin += margin;
      vehicleMap.set(vKey, vEntry);
    }

    return NextResponse.json({
      clientReport: Array.from(clientMap.values()).sort((a, b) => b.totalBilled - a.totalBilled),
      vehicleReport: Array.from(vehicleMap.values()).sort((a, b) => b.totalMargin - a.totalMargin),
    });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json({ error: "Failed to generate reports" }, { status: 500 });
  }
}
