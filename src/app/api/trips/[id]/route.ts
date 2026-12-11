import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeTripFinancials } from "@/lib/formatters";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const trip = await prisma.trip.findUnique({
      where: { id },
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
    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }
    return NextResponse.json(trip);
  } catch (error) {
    console.error("GET /api/trips/[id] error:", error);
    return NextResponse.json({ error: "Failed to load trip" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.trip.findUnique({
      where: { id },
      include: { expense: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }

    const openingOdometer =
      body.openingOdometer !== undefined
        ? body.openingOdometer === null || body.openingOdometer === ""
          ? null
          : Number(body.openingOdometer)
        : existing.openingOdometer;
    const closingOdometer =
      body.closingOdometer !== undefined
        ? body.closingOdometer === null || body.closingOdometer === ""
          ? null
          : Number(body.closingOdometer)
        : existing.closingOdometer;
    const totalKm =
      openingOdometer !== null && closingOdometer !== null
        ? Math.max(0, closingOdometer - openingOdometer)
        : existing.totalKm;

    const expPayload = body.expense || {};
    const mergedExpenseInput = {
      vehicleAdvance: expPayload.vehicleAdvance ?? existing.expense?.vehicleAdvance ?? 0,
      dieselExp1: expPayload.dieselExp1 ?? existing.expense?.dieselExp1 ?? 0,
      dieselExp2: expPayload.dieselExp2 ?? existing.expense?.dieselExp2 ?? 0,
      tollFastagExp: expPayload.tollFastagExp ?? existing.expense?.tollFastagExp ?? 0,
      lunchDinnerExp: expPayload.lunchDinnerExp ?? existing.expense?.lunchDinnerExp ?? 0,
      hamaliExp: expPayload.hamaliExp ?? existing.expense?.hamaliExp ?? 0,
      driverCharges1: expPayload.driverCharges1 ?? existing.expense?.driverCharges1 ?? 0,
      driverCharges2: expPayload.driverCharges2 ?? existing.expense?.driverCharges2 ?? 0,
      otherMiscExp: expPayload.otherMiscExp ?? existing.expense?.otherMiscExp ?? 0,
      freightChargesBilled:
        expPayload.freightChargesBilled ?? existing.expense?.freightChargesBilled ?? 0,
      freightPaidAmount:
        expPayload.freightPaidAmount ?? existing.expense?.freightPaidAmount ?? 0,
    };

    const computed = computeTripFinancials(mergedExpenseInput);

    const updated = await prisma.trip.update({
      where: { id },
      data: {
        tripDate: body.tripDate ? new Date(body.tripDate) : existing.tripDate,
        origin: body.origin ?? existing.origin,
        destination: body.destination ?? existing.destination,
        tripType: body.tripType ?? existing.tripType,
        noOfDays: body.noOfDays !== undefined ? Number(body.noOfDays) : existing.noOfDays,
        loadUnitCount:
          body.loadUnitCount !== undefined
            ? body.loadUnitCount === null || body.loadUnitCount === ""
              ? null
              : Number(body.loadUnitCount)
            : existing.loadUnitCount,
        lrNumber: body.lrNumber !== undefined ? body.lrNumber : existing.lrNumber,
        podVerified: body.podVerified !== undefined ? Boolean(body.podVerified) : existing.podVerified,
        guestName: body.guestName !== undefined ? body.guestName : existing.guestName,
        openingOdometer,
        closingOdometer,
        totalKm,
        extraRunningKm:
          body.extraRunningKm !== undefined
            ? body.extraRunningKm === null || body.extraRunningKm === ""
              ? null
              : Number(body.extraRunningKm)
            : existing.extraRunningKm,
        extraRunningCharges:
          body.extraRunningCharges !== undefined
            ? body.extraRunningCharges === null || body.extraRunningCharges === ""
              ? null
              : Number(body.extraRunningCharges)
            : existing.extraRunningCharges,
        extraRunningRemarks:
          body.extraRunningRemarks !== undefined
            ? body.extraRunningRemarks
            : existing.extraRunningRemarks,
        status: body.status ?? existing.status,
        expense: {
          upsert: {
            create: {
              ...computed,
              dieselBillNo1: expPayload.dieselBillNo1 ?? null,
              dieselBillNo2: expPayload.dieselBillNo2 ?? null,
            },
            update: {
              ...computed,
              dieselBillNo1:
                expPayload.dieselBillNo1 !== undefined
                  ? expPayload.dieselBillNo1
                  : existing.expense?.dieselBillNo1 ?? null,
              dieselBillNo2:
                expPayload.dieselBillNo2 !== undefined
                  ? expPayload.dieselBillNo2
                  : existing.expense?.dieselBillNo2 ?? null,
            },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/trips/[id] error:", error);
    return NextResponse.json({ error: "Failed to update trip" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.trip.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/trips/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete trip" }, { status: 500 });
  }
}
