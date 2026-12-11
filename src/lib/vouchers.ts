import { prisma } from "./prisma";

export async function getNextVoucherNo(firmId: string, prefix: string): Promise<string> {
  const existing = await prisma.paymentVoucher.findMany({
    where: { firmId },
    select: { voucherNo: true },
  });

  let maxNum = 0;
  for (const row of existing) {
    const digits = row.voucherNo.replace(/\D/g, "");
    const n = Number(digits);
    if (!isNaN(n) && n > maxNum) {
      maxNum = n;
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(4, "0")}`;
}
