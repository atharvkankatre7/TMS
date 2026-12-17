import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatVehiclePlate } from "@/lib/formatters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firmId = searchParams.get("firmId");
    const where = firmId && firmId !== "ALL" ? { firmId } : {};

    const vehicles = await prisma.vehicle.findMany({
      where,
      include: { firm: true },
      orderBy: { registrationNumber: "asc" },
    });
    return NextResponse.json(vehicles);
  } catch (error) {
    console.error("GET /api/vehicles error:", error);
    return NextResponse.json({ error: "Failed to load vehicles" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const registrationNumber = String(body.registrationNumber || "")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase();

    if (!registrationNumber || !body.firmId) {
      return NextResponse.json(
        { error: "Firm and registration number are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.vehicle.findUnique({
      where: { registrationNumber },
      include: { firm: true },
    });
    if (existing) {
      return NextResponse.json(
        {
          error: `Vehicle ${formatVehiclePlate(registrationNumber)} is already registered under ${existing.firm.name}.`,
        },
        { status: 409 }
      );
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        firmId: body.firmId,
        registrationNumber,
        vehicleType: body.vehicleType || "TRUCK_FREIGHT",
        ownershipType: body.ownershipType || "OWNED",
        attachedOwnerName: body.attachedOwnerName || null,
        currentOdometer: Number(body.currentOdometer || 0),
        fitnessExpiry: body.fitnessExpiry ? new Date(body.fitnessExpiry) : null,
        pucExpiry: body.pucExpiry ? new Date(body.pucExpiry) : null,
        insuranceExpiry: body.insuranceExpiry ? new Date(body.insuranceExpiry) : null,
        insurancePolicyNo: body.insurancePolicyNo || null,
        statePermitExpiry: body.statePermitExpiry ? new Date(body.statePermitExpiry) : null,
        allIndiaPermitExpiry: body.allIndiaPermitExpiry
          ? new Date(body.allIndiaPermitExpiry)
          : null,
        roadTaxExpiry: body.roadTaxExpiry ? new Date(body.roadTaxExpiry) : null,
      },
      include: { firm: true },
    });

    return NextResponse.json(vehicle, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/vehicles error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create vehicle" },
      { status: 500 }
    );
  }
}
