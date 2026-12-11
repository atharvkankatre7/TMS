import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const voucher = await prisma.paymentVoucher.findUnique({
      where: { id },
      include: {
        firm: true,
        trip: {
          include: {
            client: true,
            primaryDriver: true,
            secondaryDriver: true,
          },
        },
      },
    });
    if (!voucher) {
      return NextResponse.json({ error: "Voucher not found" }, { status: 404 });
    }
    return NextResponse.json(voucher);
  } catch (error) {
    console.error("GET /api/vouchers/[id] error:", error);
    return NextResponse.json({ error: "Failed to load voucher" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.paymentVoucher.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/vouchers/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete voucher" }, { status: 500 });
  }
}
