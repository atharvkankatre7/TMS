import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNextVoucherNo } from "@/lib/vouchers";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        firm: true,
        vehicle: true,
        primaryDriver: true,
        secondaryDriver: true,
        expense: true,
      },
    });

    if (!trip) {
      return NextResponse.json({ error: "Trip not found" }, { status: 404 });
    }
    if (!trip.expense) {
      return NextResponse.json(
        { error: "No expense record found for this trip" },
        { status: 400 }
      );
    }

    const exp = trip.expense;
    const createdVouchers = [];

    // 1. Diesel Payment Voucher (if dieselExp1 + dieselExp2 > 0)
    const dieselTotal = exp.dieselExp1 + exp.dieselExp2;
    if (dieselTotal > 0) {
      const dieselDebitItems: Array<{ accountHead: string; amount: number }> = [];
      if (exp.dieselExp1 > 0) {
        dieselDebitItems.push({
          accountHead: exp.dieselBillNo1
            ? `Diesel Expenses (Bill ${exp.dieselBillNo1})`
            : "Diesel Expenses 1",
          amount: exp.dieselExp1,
        });
      }
      if (exp.dieselExp2 > 0) {
        dieselDebitItems.push({
          accountHead: exp.dieselBillNo2
            ? `Diesel Expenses (Bill ${exp.dieselBillNo2})`
            : "Diesel Expenses 2",
          amount: exp.dieselExp2,
        });
      }

      const billRefs = [exp.dieselBillNo1, exp.dieselBillNo2].filter(Boolean).join(" & ");
      const dieselVoucherNo = await getNextVoucherNo(trip.firmId, trip.firm.voucherPrefix);

      const dieselVoucher = await prisma.paymentVoucher.create({
        data: {
          voucherNo: dieselVoucherNo,
          voucherDate: trip.tripDate,
          firmId: trip.firmId,
          tripId: trip.id,
          vehicleNumber: trip.vehicle.registrationNumber,
          voucherType: "DIESEL_PAYMENT",
          narration: billRefs
            ? `Being paid diesel bill no. ${billRefs} for trip ${trip.origin} to ${trip.destination}`
            : `Being paid diesel expenses for trip ${trip.origin} to ${trip.destination}`,
          debitItems: dieselDebitItems,
          creditAccount: trip.firm.defaultBankName,
          totalAmount: dieselTotal,
          preparedBy: "Accountant",
          receiverName: trip.primaryDriver.name,
        },
        include: { firm: true },
      });
      createdVouchers.push(dieselVoucher);
    }

    // 2. Trip Expense Payment Voucher (Driver charges, Toll, Lunch, Hamali, Misc)
    const tripDebitItems: Array<{ accountHead: string; amount: number }> = [];
    const totalDriverCharges = exp.driverCharges1 + exp.driverCharges2;
    if (totalDriverCharges > 0) {
      tripDebitItems.push({ accountHead: "Driver charges", amount: totalDriverCharges });
    }
    if (exp.tollFastagExp > 0) {
      tripDebitItems.push({ accountHead: "Toll Charges cash", amount: exp.tollFastagExp });
    }
    if (exp.lunchDinnerExp > 0) {
      tripDebitItems.push({ accountHead: "Lunch expenses", amount: exp.lunchDinnerExp });
    }
    if (exp.hamaliExp > 0) {
      tripDebitItems.push({ accountHead: "Hamali charges", amount: exp.hamaliExp });
    }
    if (exp.otherMiscExp > 0) {
      tripDebitItems.push({ accountHead: "Other Misc expenses", amount: exp.otherMiscExp });
    }

    if (tripDebitItems.length > 0) {
      const tripExpTotal = tripDebitItems.reduce((sum, item) => sum + item.amount, 0);
      const tripVoucherNo = await getNextVoucherNo(trip.firmId, trip.firm.voucherPrefix);

      const tripVoucher = await prisma.paymentVoucher.create({
        data: {
          voucherNo: tripVoucherNo,
          voucherDate: trip.tripDate,
          firmId: trip.firmId,
          tripId: trip.id,
          vehicleNumber: trip.vehicle.registrationNumber,
          voucherType: "TRIP_EXPENSE_PAYMENT",
          narration: `Being expenses incurred for the trip ${trip.origin} to ${trip.destination}`,
          debitItems: tripDebitItems,
          creditAccount: "CASH",
          totalAmount: tripExpTotal,
          preparedBy: "Accountant",
          receiverName: trip.primaryDriver.name,
        },
        include: { firm: true },
      });
      createdVouchers.push(tripVoucher);
    }

    if (createdVouchers.length === 0) {
      return NextResponse.json(
        { error: "No positive expense amounts to generate vouchers" },
        { status: 400 }
      );
    }

    return NextResponse.json({ vouchers: createdVouchers }, { status: 201 });
  } catch (error) {
    console.error("POST /api/trips/[id]/generate-vouchers error:", error);
    return NextResponse.json(
      { error: "Failed to generate vouchers from trip" },
      { status: 500 }
    );
  }
}
