import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const drivers = await prisma.driver.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(drivers);
  } catch (error) {
    console.error("GET /api/drivers error:", error);
    return NextResponse.json({ error: "Failed to load drivers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name) {
      return NextResponse.json({ error: "Driver name is required" }, { status: 400 });
    }
    const driver = await prisma.driver.create({
      data: {
        name: String(body.name).trim(),
        phone: body.phone || null,
        licenseNumber: body.licenseNumber || null,
        licenseExpiry: body.licenseExpiry ? new Date(body.licenseExpiry) : null,
        defaultTripAllowance: Number(body.defaultTripAllowance || 0),
      },
    });
    return NextResponse.json(driver, { status: 201 });
  } catch (error) {
    console.error("POST /api/drivers error:", error);
    return NextResponse.json({ error: "Failed to create driver" }, { status: 500 });
  }
}
