import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const firms = await prisma.firm.findMany({
      orderBy: { name: "asc" },
    });
    return NextResponse.json(firms);
  } catch (error) {
    console.error("GET /api/firms error:", error);
    return NextResponse.json({ error: "Failed to load firms" }, { status: 500 });
  }
}
