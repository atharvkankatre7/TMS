import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNextVoucherNo } from "@/lib/vouchers";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const firmId = searchParams.get("firmId");
    const voucherType = searchParams.get("voucherType");

    const where: Record<string, unknown> = {};
    if (firmId && firmId !== "ALL") where.firmId = firmId;
    if (voucherType && voucherType !== "ALL") where.voucherType = voucherType;

    const vouchers = await prisma.paymentVoucher.findMany({
      where,
      include: {
        firm: true,
        trip: {
          include: { client: true },
        },
      },
      orderBy: [{ voucherDate: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json(vouchers);
  } catch (error) {
    console.error("GET /api/vouchers error:", error);
    return NextResponse.json({ error: "Failed to load vouchers" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.firmId || !body.vehicleNumber || !body.narration) {
      return NextResponse.json(
        { error: "Firm, vehicle number, and narration are required" },
        { status: 400 }
      );
    }

    const firm = await prisma.firm.findUnique({ where: { id: body.firmId } });
    if (!firm) {
      return NextResponse.json({ error: "Firm not found" }, { status: 404 });
    }

    const debitItems: Array<{ accountHead: string; amount: number }> = Array.isArray(body.debitItems)
      ? body.debitItems.map((item: { accountHead: string; amount: number }) => ({
          accountHead: String(item.accountHead || "General Expense"),
          amount: Number(item.amount || 0),
        }))
      : [];

    const totalAmount =
      body.totalAmount !== undefined
        ? Number(body.totalAmount)
        : debitItems.reduce((sum, i) => sum + i.amount, 0);

    const voucherNo = body.voucherNo
      ? String(body.voucherNo)
      : await getNextVoucherNo(firm.id, firm.voucherPrefix);

    const voucher = await prisma.paymentVoucher.create({
      data: {
        voucherNo,
        voucherDate: body.voucherDate ? new Date(body.voucherDate) : new Date(),
        firmId: firm.id,
        tripId: body.tripId || null,
        vehicleNumber: String(body.vehicleNumber).toUpperCase().replace(/\s+/g, ""),
        voucherType: body.voucherType || "GENERAL_PAYMENT",
        narration: String(body.narration),
        debitItems,
        creditAccount: body.creditAccount || "CASH",
        totalAmount,
        preparedBy: body.preparedBy || "Accountant",
        receiverName: body.receiverName || null,
      },
      include: { firm: true, trip: true },
    });

    return NextResponse.json(voucher, { status: 201 });
  } catch (error) {
    console.error("POST /api/vouchers error:", error);
    return NextResponse.json({ error: "Failed to create voucher" }, { status: 500 });
  }
}
