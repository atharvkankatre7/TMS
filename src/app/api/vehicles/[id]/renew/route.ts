import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_RTO_FIELDS = new Set([
  "fitnessExpiry",
  "pucExpiry",
  "insuranceExpiry",
  "statePermitExpiry",
  "allIndiaPermitExpiry",
  "roadTaxExpiry",
]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { docField, newExpiryDate, insurancePolicyNo } = body;

    if (!ALLOWED_RTO_FIELDS.has(docField) || !newExpiryDate) {
      return NextResponse.json(
        { error: "Valid docField and newExpiryDate are required" },
        { status: 400 }
      );
    }

    const updateData: Record<string, Date | string> = {
      [docField]: new Date(newExpiryDate),
    };
    if (docField === "insuranceExpiry" && insurancePolicyNo) {
      updateData.insurancePolicyNo = String(insurancePolicyNo);
    }

    const updated = await prisma.vehicle.update({
      where: { id },
      data: updateData,
      include: { firm: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("POST /api/vehicles/[id]/renew error:", error);
    return NextResponse.json({ error: "Failed to renew document" }, { status: 500 });
  }
}
