import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: [{ companyName: "asc" }, { plantLocation: "asc" }],
    });
    return NextResponse.json(clients);
  } catch (error) {
    console.error("GET /api/clients error:", error);
    return NextResponse.json({ error: "Failed to load clients" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.companyName || !body.plantLocation) {
      return NextResponse.json(
        { error: "Company name and plant location are required" },
        { status: 400 }
      );
    }
    const client = await prisma.client.create({
      data: {
        companyName: String(body.companyName).trim(),
        plantLocation: String(body.plantLocation).trim(),
        standardFreightRate: Number(body.standardFreightRate || 0),
        extraKmRate: Number(body.extraKmRate || 0),
      },
    });
    return NextResponse.json(client, { status: 201 });
  } catch (error) {
    console.error("POST /api/clients error:", error);
    return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
  }
}
