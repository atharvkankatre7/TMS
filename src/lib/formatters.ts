export function formatINR(amount: number | null | undefined): string {
  const num = Number(amount ?? 0);
  return (
    "₹ " +
    num.toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}

export function formatVehiclePlate(plate: string | null | undefined): string {
  if (!plate) return "";
  const clean = plate.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  // Match standard Indian plates like MH09GW8971 -> MH09 GW 8971 or MH51C8971 -> MH51 C 8971
  const match = clean.match(/^([A-Z]{2}\d{2})([A-Z]{1,3})(\d{1,4})$/);
  if (match) {
    return `${match[1]} ${match[2]} ${match[3]}`;
  }
  return clean;
}

export function formatDateDDMMYYYY(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "-";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return "-";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatDateInput(dateInput: Date | string | null | undefined): string {
  if (!dateInput) return "";
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

export interface ExpenseInput {
  vehicleAdvance?: number;
  dieselExp1?: number;
  dieselExp2?: number;
  tollFastagExp?: number;
  lunchDinnerExp?: number;
  hamaliExp?: number;
  driverCharges1?: number;
  driverCharges2?: number;
  otherMiscExp?: number;
  freightChargesBilled?: number;
  freightPaidAmount?: number;
}

export function computeTripFinancials(input: ExpenseInput) {
  const vehicleAdvance = Number(input.vehicleAdvance ?? 0);
  const dieselExp1 = Number(input.dieselExp1 ?? 0);
  const dieselExp2 = Number(input.dieselExp2 ?? 0);
  const tollFastagExp = Number(input.tollFastagExp ?? 0);
  const lunchDinnerExp = Number(input.lunchDinnerExp ?? 0);
  const hamaliExp = Number(input.hamaliExp ?? 0);
  const driverCharges1 = Number(input.driverCharges1 ?? 0);
  const driverCharges2 = Number(input.driverCharges2 ?? 0);
  const otherMiscExp = Number(input.otherMiscExp ?? 0);
  const freightChargesBilled = Number(input.freightChargesBilled ?? 0);
  const freightPaidAmount = Number(input.freightPaidAmount ?? 0);

  const totalTripExpense =
    dieselExp1 +
    dieselExp2 +
    tollFastagExp +
    lunchDinnerExp +
    hamaliExp +
    driverCharges1 +
    driverCharges2 +
    otherMiscExp;

  const freightMargin = freightChargesBilled - totalTripExpense;
  const balanceReceivable = freightChargesBilled - freightPaidAmount;
  const driverBalanceSettlement =
    driverCharges1 +
    driverCharges2 +
    tollFastagExp +
    lunchDinnerExp +
    hamaliExp -
    vehicleAdvance;

  return {
    vehicleAdvance,
    dieselExp1,
    dieselExp2,
    tollFastagExp,
    lunchDinnerExp,
    hamaliExp,
    driverCharges1,
    driverCharges2,
    otherMiscExp,
    totalTripExpense,
    freightChargesBilled,
    freightMargin,
    freightPaidAmount,
    balanceReceivable,
    driverBalanceSettlement,
  };
}

export type RtoDocStatus = "VALID" | "EXPIRING_SOON" | "EXPIRED" | "MISSING";

export interface RtoAlertItem {
  vehicleId: string;
  registrationNumber: string;
  firmId: string;
  firmName: string;
  docField:
    | "fitnessExpiry"
    | "pucExpiry"
    | "insuranceExpiry"
    | "statePermitExpiry"
    | "allIndiaPermitExpiry"
    | "roadTaxExpiry";
  docLabel: string;
  expiryDate: string | null;
  daysRemaining: number | null;
  status: RtoDocStatus;
}

export const RTO_DOC_LABELS: Record<RtoAlertItem["docField"], string> = {
  fitnessExpiry: "Fitness (FC)",
  pucExpiry: "PUC",
  insuranceExpiry: "Insurance",
  statePermitExpiry: "State Permit",
  allIndiaPermitExpiry: "All India Permit",
  roadTaxExpiry: "Road Tax",
};

export function getRtoStatus(expiryDate: Date | string | null | undefined, now = new Date()): {
  status: RtoDocStatus;
  daysRemaining: number | null;
} {
  if (!expiryDate) return { status: "MISSING", daysRemaining: null };
  const exp = typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate;
  if (isNaN(exp.getTime())) return { status: "MISSING", daysRemaining: null };

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfExp = new Date(exp.getFullYear(), exp.getMonth(), exp.getDate());
  const diffMs = startOfExp.getTime() - startOfToday.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) return { status: "EXPIRED", daysRemaining };
  if (daysRemaining <= 30) return { status: "EXPIRING_SOON", daysRemaining };
  return { status: "VALID", daysRemaining };
}
