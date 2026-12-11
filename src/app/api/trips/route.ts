import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeTripFinancials } from "@/lib/formatters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firmId = searchParams.get("firmId");
    const category = searchParams.get("category");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (firmId && firmId !== "ALL") where.firmId = firmId;
    if (category && category !== "ALL") {
      if (category === "GUEST_AND_SPECIAL") {
        where.tripCategory = { in: ["GUEST_CAR", "SPECIAL_DUTY"] };
      } else {
        where.tripCategory = category;
      }
    }
    if (status && status !== "ALL") where.status = status;

    const trips = await prisma.trip.findMany({
      where,
      include: {
        firm: true,
        client: true,
        vehicle: true,
        primaryDriver: true,
        secondaryDriver: true,
        expense: true,
        vouchers: true,
      },
      orderBy: [{ tripDate: "desc" }, { serialNo: "desc" }],
    });

    return NextResponse.json(trips);
  } catch (error) {
    console.error("GET /api/trips error:", error);
    return NextResponse.json({ error: "Failed to load trips" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.firmId || !body.clientId || !body.vehicleId || !body.primaryDriverId || !body.destination) {
      return NextResponse.json(
        { error: "Firm, client, vehicle, primary driver, and destination are required" },
        { status: 400 }
      );
    }

    const lastTrip = await prisma.trip.findFirst({
      where: { firmId: body.firmId },
      orderBy: { serialNo: "desc" },
      select: { serialNo: true },
    });
    const nextSerialNo = (lastTrip?.serialNo ?? 0) + 1;

    const openingOdometer =
      body.openingOdometer !== undefined && body.openingOdometer !== "" && body.openingOdometer !== null
        ? Number(body.openingOdometer)
        : null;
    const closingOdometer =
      body.closingOdometer !== undefined && body.closingOdometer !== "" && body.closingOdometer !== null
        ? Number(body.closingOdometer)
        : null;
    const totalKm =
      openingOdometer !== null && closingOdometer !== null
        ? Math.max(0, closingOdometer - openingOdometer)
        : body.totalKm !== undefined && body.totalKm !== null
          ? Number(body.totalKm)
          : null;

    const financials = computeTripFinancials({
      vehicleAdvance: body.vehicleAdvance ?? body.expense?.vehicleAdvance ?? 0,
      dieselExp1: body.expense?.dieselExp1 ?? 0,
      dieselExp2: body.expense?.dieselExp2 ?? 0,
      tollFastagExp: body.expense?.tollFastagExp ?? 0,
      lunchDinnerExp: body.expense?.lunchDinnerExp ?? 0,
      hamaliExp: body.expense?.hamaliExp ?? 0,
      driverCharges1: body.expense?.driverCharges1 ?? 0,
      driverCharges2: body.expense?.driverCharges2 ?? 0,
      otherMiscExp: body.expense?.otherMiscExp ?? 0,
      freightChargesBilled:
        body.freightChargesBilled ?? body.expense?.freightChargesBilled ?? 0,
      freightPaidAmount: body.expense?.freightPaidAmount ?? 0,
    });

    const trip = await prisma.trip.create({
      data: {
        serialNo: nextSerialNo,
        firmId: body.firmId,
        tripDate: body.tripDate ? new Date(body.tripDate) : new Date(),
        tripCategory: body.tripCategory || "FREIGHT",
        clientId: body.clientId,
        origin: body.origin || "Jaysingpur",
        destination: body.destination,
        tripType: body.tripType || "ONE_WAY",
        noOfDays: Number(body.noOfDays || 1),
        vehicleId: body.vehicleId,
        primaryDriverId: body.primaryDriverId,
        primaryDriverShare: Number(body.primaryDriverShare ?? 1.0),
        secondaryDriverId: body.secondaryDriverId || null,
        secondaryDriverShare: body.secondaryDriverId
          ? Number(body.secondaryDriverShare ?? 0.5)
          : null,
        loadUnitCount:
          body.loadUnitCount !== undefined && body.loadUnitCount !== "" && body.loadUnitCount !== null
            ? Number(body.loadUnitCount)
            : null,
        lrNumber: body.lrNumber || null,
        podVerified: Boolean(body.podVerified),
        guestName: body.guestName || null,
        openingOdometer,
        closingOdometer,
        totalKm,
        extraRunningKm:
          body.extraRunningKm !== undefined && body.extraRunningKm !== "" && body.extraRunningKm !== null
            ? Number(body.extraRunningKm)
            : null,
        extraRunningCharges:
          body.extraRunningCharges !== undefined &&
          body.extraRunningCharges !== "" &&
          body.extraRunningCharges !== null
            ? Number(body.extraRunningCharges)
            : null,
        extraRunningRemarks: body.extraRunningRemarks || null,
        status: body.status || "DISPATCHED",
        expense: {
          create: {
            ...financials,
            dieselBillNo1: body.expense?.dieselBillNo1 || null,
            dieselBillNo2: body.expense?.dieselBillNo2 || null,
          },
        },
      },
      include: {
        firm: true,
        client: true,
        vehicle: true,
        primaryDriver: true,
        secondaryDriver: true,
        expense: true,
        vouchers: true,
      },
    });

    if (closingOdometer !== null) {
      await prisma.vehicle.updateMany({
        where: { id: body.vehicleId, currentOdometer: { lt: closingOdometer } },
        data: { currentOdometer: closingOdometer },
      });
    }

    return NextResponse.json(trip, { status: 201 });
  } catch (error) {
    console.error("POST /api/trips error:", error);
    return NextResponse.json({ error: "Failed to create trip" }, { status: 500 });
  }
}
