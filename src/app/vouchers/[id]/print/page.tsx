import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  formatDateDDMMYYYY,
  formatVehiclePlate,
} from "@/lib/formatters";
import { PrintVoucherActions } from "@/components/PrintVoucherActions";

export const dynamic = "force-dynamic";

export default async function PrintVoucherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const voucher = await prisma.paymentVoucher.findUnique({
    where: { id },
    include: { firm: true },
  });

  if (!voucher) {
    notFound();
  }

  const debitItems = Array.isArray(voucher.debitItems)
    ? (voucher.debitItems as Array<{ accountHead: string; amount: number }>)
    : [];

  const titleText =
    voucher.voucherType === "TRIP_EXPENSE_PAYMENT"
      ? "EXPENSES PAYMENT VOUCHER"
      : "PAYMENT VOUCHER";

  const isCashCredit = voucher.creditAccount.toUpperCase() === "CASH";
  const bankName = voucher.firm.defaultBankName;

  const formatAmt = (n: number) =>
    n.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <PrintVoucherActions voucherNo={voucher.voucherNo} />

      {/* A5 Landscape / Half-A4 Crisp Accounting Layout */}
      <div className="print-only-container max-w-[780px] mx-auto bg-white border-2 border-black p-5 shadow-md print:shadow-none text-black font-sans">
        {/* Top Header */}
        <div className="relative text-center border-b-2 border-black pb-2.5">
          <img
            src="/logo.png"
            alt="Harshad & Yogesh Roadlines"
            className="w-16 h-16 object-contain absolute left-1 top-0"
          />
          <h1 className="text-xl font-extrabold tracking-wide uppercase">
            {voucher.firm.name}
          </h1>
          <p className="text-[11px] font-medium mt-0.5 uppercase tracking-tight">
            {voucher.firm.address}
          </p>
          <p className="text-[11px] font-semibold mt-0.5">
            CONTACT NO. : {voucher.firm.phoneNumbers}
          </p>
          <div className="mt-2 inline-block border-2 border-black px-5 py-0.5 text-xs font-extrabold tracking-widest uppercase">
            {titleText}
          </div>
        </div>

        {/* Meta Row */}
        <div className="flex items-center justify-between text-xs font-bold pt-2.5 pb-1.5 border-b border-black">
          <div>
            Voucher No : <span className="font-mono">{voucher.voucherNo}</span>
          </div>
          <div>
            Voucher Date :{" "}
            <span className="font-mono">{formatDateDDMMYYYY(voucher.voucherDate)}</span>
          </div>
        </div>

        <div className="text-xs font-bold py-1.5 border-b-2 border-black">
          VEHICLE NO :-{" "}
          <span className="font-mono tracking-wider">
            {formatVehiclePlate(voucher.vehicleNumber)}
          </span>
        </div>

        {/* Body Table */}
        <div className="border-b-2 border-black">
          {/* Narration Row */}
          <div className="py-2 px-1 border-b border-black text-xs">
            <span className="font-bold underline mr-2">Narration :</span>
            <span className="font-medium leading-relaxed">{voucher.narration}</span>
          </div>

          {/* DEBIT TO Section */}
          <div className="border-b border-black">
            <div className="grid grid-cols-12 bg-slate-100 print:bg-transparent border-b border-black text-[11px] font-extrabold uppercase">
              <div className="col-span-9 py-1 px-2 border-r border-black">DEBIT TO</div>
              <div className="col-span-3 py-1 px-2 text-right">Amount (₹)</div>
            </div>
            {debitItems.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 text-xs border-b border-black/30 last:border-b-0"
              >
                <div className="col-span-9 py-1.5 px-2 border-r border-black font-medium">
                  {item.accountHead}
                </div>
                <div className="col-span-3 py-1.5 px-2 text-right font-mono font-semibold">
                  {formatAmt(Number(item.amount || 0))}
                </div>
              </div>
            ))}
            <div className="grid grid-cols-12 text-xs font-bold border-t border-black bg-slate-50 print:bg-transparent">
              <div className="col-span-9 py-1.5 px-2 border-r border-black text-right uppercase">
                Total Debit
              </div>
              <div className="col-span-3 py-1.5 px-2 text-right font-mono">
                {formatAmt(voucher.totalAmount)}
              </div>
            </div>
          </div>

          {/* CREDIT TO Section */}
          <div>
            <div className="grid grid-cols-12 bg-slate-100 print:bg-transparent border-b border-black text-[11px] font-extrabold uppercase">
              <div className="col-span-9 py-1 px-2 border-r border-black">CREDIT TO</div>
              <div className="col-span-3 py-1 px-2 text-right">Amount (₹)</div>
            </div>
            <div className="grid grid-cols-12 text-xs border-b border-black/30">
              <div className="col-span-9 py-1.5 px-2 border-r border-black font-medium">
                Cash
              </div>
              <div className="col-span-3 py-1.5 px-2 text-right font-mono font-semibold">
                {isCashCredit ? formatAmt(voucher.totalAmount) : "-"}
              </div>
            </div>
            <div className="grid grid-cols-12 text-xs">
              <div className="col-span-9 py-1.5 px-2 border-r border-black font-medium">
                {bankName}
              </div>
              <div className="col-span-3 py-1.5 px-2 text-right font-mono font-semibold">
                {!isCashCredit ? formatAmt(voucher.totalAmount) : "-"}
              </div>
            </div>
            <div className="grid grid-cols-12 text-xs font-bold border-t border-black bg-slate-50 print:bg-transparent">
              <div className="col-span-9 py-1.5 px-2 border-r border-black text-right uppercase">
                Total Credit
              </div>
              <div className="col-span-3 py-1.5 px-2 text-right font-mono">
                {formatAmt(voucher.totalAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Signature Row */}
        <div className="grid grid-cols-3 gap-4 pt-8 pb-1 text-xs font-bold">
          <div>
            <div className="border-t border-black/60 pt-1">
              Prepared by :{" "}
              <span className="font-normal">{voucher.preparedBy || "Accountant"}</span>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-black/60 pt-1">
              Receivers Signature :{" "}
              <span className="font-normal">{voucher.receiverName || ""}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="border-t border-black/60 pt-1">
              Authorities Signature :
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
