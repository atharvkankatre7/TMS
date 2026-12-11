import { PrismaClient } from "@prisma/client";
import { computeTripFinancials } from "../src/lib/formatters";

const prisma = new PrismaClient();

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  console.log("Seeding Dual-Firm Fleet & Transport Management database...");

  // Clean existing data in dependency order for idempotent re-seeding
  await prisma.paymentVoucher.deleteMany();
  await prisma.tripExpenseAndBilling.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.client.deleteMany();
  await prisma.firm.deleteMany();

  const now = new Date();

  // 1. Firms
  const harshad = await prisma.firm.create({
    data: {
      name: "Harshad Roadlines",
      address:
        "MOUJE AAGAR, PLOT NO. 3, UPKAR NAGAR, JAYSINGPUR, TAL - SHIROL, DIST - KOLHAPUR",
      phoneNumbers: "9657248971, 9657708971",
      defaultBankName: "FEDERAL BANK",
      voucherPrefix: "HR-",
    },
  });

  const yogesh = await prisma.firm.create({
    data: {
      name: "Yogesh Roadlines",
      address:
        "AVCHIT NAGAR, NANDANI ROAD, JAYSINGPUR, TAL - SHIROL, DIST - KOLHAPUR",
      phoneNumbers: "9657248971",
      defaultBankName: "ICICI BANK",
      voucherPrefix: "YR-",
    },
  });

  // 2. Vehicles (6 vehicles with staggered RTO dates: 1 expired PUC, 1 insurance expiring in 10 days)
  const vMH09GW8971 = await prisma.vehicle.create({
    data: {
      firmId: harshad.id,
      registrationNumber: "MH09GW8971",
      vehicleType: "TRUCK_FREIGHT",
      ownershipType: "OWNED",
      currentOdometer: 142580,
      fitnessExpiry: addDays(now, 180),
      pucExpiry: addDays(now, -12), // EXPIRED PUC
      insuranceExpiry: addDays(now, 140),
      insurancePolicyNo: "NIA-2026-897101",
      statePermitExpiry: addDays(now, 260),
      allIndiaPermitExpiry: addDays(now, 210),
      roadTaxExpiry: addDays(now, 120),
    },
  });

  const vMH51C8971 = await prisma.vehicle.create({
    data: {
      firmId: harshad.id,
      registrationNumber: "MH51C8971",
      vehicleType: "TRUCK_FREIGHT",
      ownershipType: "OWNED",
      currentOdometer: 98420,
      fitnessExpiry: addDays(now, 95),
      pucExpiry: addDays(now, 65),
      insuranceExpiry: addDays(now, 10), // EXPIRING IN 10 DAYS
      insurancePolicyNo: "HDFC-ERGO-518971",
      statePermitExpiry: addDays(now, 310),
      allIndiaPermitExpiry: addDays(now, 185),
      roadTaxExpiry: addDays(now, 200),
    },
  });

  const vMH09FL9253 = await prisma.vehicle.create({
    data: {
      firmId: yogesh.id,
      registrationNumber: "MH09FL9253",
      vehicleType: "TRUCK_FREIGHT",
      ownershipType: "OWNED",
      currentOdometer: 176200,
      fitnessExpiry: addDays(now, 22), // Expiring soon (22 days)
      pucExpiry: addDays(now, 90),
      insuranceExpiry: addDays(now, 240),
      insurancePolicyNo: "ICICI-LOMB-92530",
      statePermitExpiry: addDays(now, 175),
      allIndiaPermitExpiry: addDays(now, 160),
      roadTaxExpiry: addDays(now, 88),
    },
  });

  const vKA22AA0347 = await prisma.vehicle.create({
    data: {
      firmId: yogesh.id,
      registrationNumber: "KA22AA0347",
      vehicleType: "TRUCK_FREIGHT",
      ownershipType: "ATTACHED_MARKET",
      attachedOwnerName: "Suresh Transport Belgaum",
      currentOdometer: 215400,
      fitnessExpiry: addDays(now, 145),
      pucExpiry: addDays(now, 110),
      insuranceExpiry: addDays(now, 195),
      insurancePolicyNo: "UIIC-KA22-0347",
      statePermitExpiry: addDays(now, 220),
      allIndiaPermitExpiry: addDays(now, 140),
      roadTaxExpiry: addDays(now, 95),
    },
  });

  const vKA28D4595 = await prisma.vehicle.create({
    data: {
      firmId: harshad.id,
      registrationNumber: "KA28D4595",
      vehicleType: "GUEST_CAR",
      ownershipType: "OWNED",
      currentOdometer: 64320,
      fitnessExpiry: addDays(now, 300),
      pucExpiry: addDays(now, 75),
      insuranceExpiry: addDays(now, 210),
      insurancePolicyNo: "BAJAJ-ALL-4595",
      statePermitExpiry: addDays(now, 280),
      allIndiaPermitExpiry: addDays(now, 280),
      roadTaxExpiry: addDays(now, 360),
    },
  });

  const vMH51A9420 = await prisma.vehicle.create({
    data: {
      firmId: yogesh.id,
      registrationNumber: "MH51A9420",
      vehicleType: "GUEST_CAR",
      ownershipType: "OWNED",
      currentOdometer: 51890,
      fitnessExpiry: addDays(now, 250),
      pucExpiry: addDays(now, 85),
      insuranceExpiry: addDays(now, 165),
      insurancePolicyNo: "TATA-AIG-9420",
      statePermitExpiry: addDays(now, 240),
      allIndiaPermitExpiry: addDays(now, 240),
      roadTaxExpiry: addDays(now, 290),
    },
  });

  // 3. Drivers (8 drivers)
  const dRaju = await prisma.driver.create({
    data: {
      name: "Raju",
      phone: "9822114401",
      licenseNumber: "MH09-2015-0041289",
      licenseExpiry: addDays(now, 540),
      defaultTripAllowance: 2500,
    },
  });
  const dSandip = await prisma.driver.create({
    data: {
      name: "Sandip",
      phone: "9822114402",
      licenseNumber: "MH09-2017-0082144",
      licenseExpiry: addDays(now, 410),
      defaultTripAllowance: 2200,
    },
  });
  const dRam = await prisma.driver.create({
    data: {
      name: "Ram",
      phone: "9822114403",
      licenseNumber: "MH09-2016-0033910",
      licenseExpiry: addDays(now, 620),
      defaultTripAllowance: 2500,
    },
  });
  const dBasu = await prisma.driver.create({
    data: {
      name: "Basu",
      phone: "9822114404",
      licenseNumber: "KA22-2014-0019283",
      licenseExpiry: addDays(now, 320),
      defaultTripAllowance: 2400,
    },
  });
  const dShridhar = await prisma.driver.create({
    data: {
      name: "Shridhar",
      phone: "9822114405",
      licenseNumber: "MH51-2018-0055210",
      licenseExpiry: addDays(now, 710),
      defaultTripAllowance: 2300,
    },
  });
  const dRatan = await prisma.driver.create({
    data: {
      name: "Ratan",
      phone: "9822114406",
      licenseNumber: "MH09-2019-0077412",
      licenseExpiry: addDays(now, 480),
      defaultTripAllowance: 1800,
    },
  });
  const dRajgire = await prisma.driver.create({
    data: {
      name: "Rajgire",
      phone: "9822114407",
      licenseNumber: "MH51-2016-0091823",
      licenseExpiry: addDays(now, 390),
      defaultTripAllowance: 2000,
    },
  });
  const dYogeshPatil = await prisma.driver.create({
    data: {
      name: "Yogesh Patil",
      phone: "9657248971",
      licenseNumber: "MH09-2013-0011002",
      licenseExpiry: addDays(now, 800),
      defaultTripAllowance: 1500,
    },
  });

  // 4. Clients
  const cTvsHosur = await prisma.client.create({
    data: {
      companyName: "TVS Motor Company",
      plantLocation: "Hosur",
      standardFreightRate: 42000,
      extraKmRate: 18,
    },
  });
  const cTvsMysore = await prisma.client.create({
    data: {
      companyName: "TVS Motor Company",
      plantLocation: "Mysore",
      standardFreightRate: 36000,
      extraKmRate: 18,
    },
  });
  const cTvsNarasapur = await prisma.client.create({
    data: {
      companyName: "TVS Motor Company",
      plantLocation: "Narasapur",
      standardFreightRate: 44500,
      extraKmRate: 18,
    },
  });
  const cHondaKolhapur = await prisma.client.create({
    data: {
      companyName: "Honda",
      plantLocation: "Kolhapur",
      standardFreightRate: 4500,
      extraKmRate: 16,
    },
  });
  const cHondaMumbai = await prisma.client.create({
    data: {
      companyName: "Honda",
      plantLocation: "Mumbai",
      standardFreightRate: 28000,
      extraKmRate: 16,
    },
  });

  // Helper to create trip + expense
  async function createTripWithExpense(
    tripData: Parameters<typeof prisma.trip.create>[0]["data"],
    expInput: {
      vehicleAdvance: number;
      dieselExp1: number;
      dieselBillNo1?: string;
      dieselExp2: number;
      dieselBillNo2?: string;
      tollFastagExp: number;
      lunchDinnerExp: number;
      hamaliExp: number;
      driverCharges1: number;
      driverCharges2: number;
      otherMiscExp: number;
      freightChargesBilled: number;
      freightPaidAmount: number;
    }
  ) {
    const computed = computeTripFinancials(expInput);
    return prisma.trip.create({
      data: {
        ...tripData,
        expense: {
          create: {
            ...computed,
            dieselBillNo1: expInput.dieselBillNo1 ?? null,
            dieselBillNo2: expInput.dieselBillNo2 ?? null,
          },
        },
      },
      include: {
        firm: true,
        vehicle: true,
        primaryDriver: true,
        secondaryDriver: true,
        client: true,
        expense: true,
      },
    });
  }

  // 5. 10 Realistic Trips
  const t1 = await createTripWithExpense(
    {
      serialNo: 1,
      firmId: harshad.id,
      tripDate: addDays(now, -14),
      tripCategory: "FREIGHT",
      clientId: cTvsHosur.id,
      origin: "Jaysingpur",
      destination: "Bangalore (Hosur)",
      tripType: "ONE_WAY",
      noOfDays: 2,
      vehicleId: vMH09GW8971.id,
      primaryDriverId: dRaju.id,
      primaryDriverShare: 1.0,
      loadUnitCount: 12,
      lrNumber: "HR-LR-1041",
      podVerified: true,
      status: "SETTLED",
    },
    {
      vehicleAdvance: 15000,
      dieselExp1: 12400,
      dieselBillNo1: "HP-4412",
      dieselExp2: 8600,
      dieselBillNo2: "IOC-8910",
      tollFastagExp: 2450,
      lunchDinnerExp: 1200,
      hamaliExp: 1800,
      driverCharges1: 3500,
      driverCharges2: 0,
      otherMiscExp: 450,
      freightChargesBilled: 42000,
      freightPaidAmount: 42000,
    }
  );

  const t2 = await createTripWithExpense(
    {
      serialNo: 2,
      firmId: harshad.id,
      tripDate: addDays(now, -11),
      tripCategory: "FREIGHT",
      clientId: cTvsMysore.id,
      origin: "Jaysingpur",
      destination: "Mysore",
      tripType: "ONE_WAY",
      noOfDays: 2,
      vehicleId: vMH51C8971.id,
      primaryDriverId: dBasu.id,
      primaryDriverShare: 1.0,
      secondaryDriverId: dSandip.id,
      secondaryDriverShare: 0.5,
      loadUnitCount: 11,
      lrNumber: "HR-LR-1042",
      podVerified: true,
      status: "BILLED",
    },
    {
      vehicleAdvance: 12000,
      dieselExp1: 10500,
      dieselBillNo1: "BP-2218",
      dieselExp2: 6200,
      dieselBillNo2: "HP-9941",
      tollFastagExp: 1950,
      lunchDinnerExp: 1100,
      hamaliExp: 1500,
      driverCharges1: 2400,
      driverCharges2: 1100,
      otherMiscExp: 300,
      freightChargesBilled: 36000,
      freightPaidAmount: 20000,
    }
  );

  const t3 = await createTripWithExpense(
    {
      serialNo: 3,
      firmId: harshad.id,
      tripDate: addDays(now, -9),
      tripCategory: "GUEST_CAR",
      clientId: cHondaKolhapur.id,
      origin: "Saroj",
      destination: "Kolhapur Airport",
      tripType: "UP_AND_DOWN",
      noOfDays: 1,
      vehicleId: vKA28D4595.id,
      primaryDriverId: dRatan.id,
      primaryDriverShare: 1.0,
      guestName: "Kinikar Sir",
      openingOdometer: 63810,
      closingOdometer: 63965,
      totalKm: 155,
      extraRunningKm: 25,
      extraRunningCharges: 400,
      extraRunningRemarks: "Gokul Shirgaon to Mahalaxmi to Kolhapur",
      status: "SETTLED",
    },
    {
      vehicleAdvance: 1500,
      dieselExp1: 1450,
      dieselBillNo1: "IOC-1190",
      dieselExp2: 0,
      tollFastagExp: 180,
      lunchDinnerExp: 350,
      hamaliExp: 0,
      driverCharges1: 800,
      driverCharges2: 0,
      otherMiscExp: 100,
      freightChargesBilled: 4900,
      freightPaidAmount: 4900,
    }
  );

  const t4 = await createTripWithExpense(
    {
      serialNo: 4,
      firmId: harshad.id,
      tripDate: addDays(now, -7),
      tripCategory: "GUEST_CAR",
      clientId: cTvsHosur.id,
      origin: "Jaysingpur",
      destination: "Hosur (TVS Plant)",
      tripType: "MULTI_DAY",
      noOfDays: 3,
      vehicleId: vKA28D4595.id,
      primaryDriverId: dYogeshPatil.id,
      primaryDriverShare: 1.0,
      guestName: "Deepak Magdum",
      openingOdometer: 63965,
      closingOdometer: 65325,
      totalKm: 1360,
      extraRunningKm: 110,
      extraRunningCharges: 1980,
      extraRunningRemarks: "Hosur plant rounds + Bangalore hotel drop",
      status: "BILLED",
    },
    {
      vehicleAdvance: 10000,
      dieselExp1: 6800,
      dieselBillNo1: "HP-7823",
      dieselExp2: 5100,
      dieselBillNo2: "BP-3301",
      tollFastagExp: 1650,
      lunchDinnerExp: 1800,
      hamaliExp: 0,
      driverCharges1: 2400,
      driverCharges2: 0,
      otherMiscExp: 350,
      freightChargesBilled: 28500,
      freightPaidAmount: 0,
    }
  );

  const t5 = await createTripWithExpense(
    {
      serialNo: 1,
      firmId: yogesh.id,
      tripDate: addDays(now, -8),
      tripCategory: "FREIGHT",
      clientId: cTvsNarasapur.id,
      origin: "Jaysingpur",
      destination: "Narasapur (Kolar)",
      tripType: "ONE_WAY",
      noOfDays: 2,
      vehicleId: vMH09FL9253.id,
      primaryDriverId: dRam.id,
      primaryDriverShare: 1.0,
      loadUnitCount: 10,
      lrNumber: "YR-LR-2011",
      podVerified: true,
      status: "SETTLED",
    },
    {
      vehicleAdvance: 18000,
      dieselExp1: 14200,
      dieselBillNo1: "IOC-5501",
      dieselExp2: 7800,
      dieselBillNo2: "HP-6102",
      tollFastagExp: 2650,
      lunchDinnerExp: 1300,
      hamaliExp: 1600,
      driverCharges1: 3500,
      driverCharges2: 0,
      otherMiscExp: 500,
      freightChargesBilled: 44500,
      freightPaidAmount: 44500,
    }
  );

  const t6 = await createTripWithExpense(
    {
      serialNo: 2,
      firmId: yogesh.id,
      tripDate: addDays(now, -5),
      tripCategory: "FREIGHT",
      clientId: cHondaMumbai.id,
      origin: "Kolhapur",
      destination: "Mumbai (Chakan/Taloja)",
      tripType: "ONE_WAY",
      noOfDays: 1,
      vehicleId: vKA22AA0347.id,
      primaryDriverId: dShridhar.id,
      primaryDriverShare: 1.0,
      loadUnitCount: 8,
      lrNumber: "YR-LR-2012",
      podVerified: true,
      status: "BILLED",
    },
    {
      vehicleAdvance: 10000,
      dieselExp1: 9200,
      dieselBillNo1: "BP-9012",
      dieselExp2: 0,
      tollFastagExp: 1850,
      lunchDinnerExp: 750,
      hamaliExp: 1200,
      driverCharges1: 2300,
      driverCharges2: 0,
      otherMiscExp: 200,
      freightChargesBilled: 28000,
      freightPaidAmount: 15000,
    }
  );

  const t7 = await createTripWithExpense(
    {
      serialNo: 3,
      firmId: yogesh.id,
      tripDate: addDays(now, -4),
      tripCategory: "GUEST_CAR",
      clientId: cHondaKolhapur.id,
      origin: "Kolhapur",
      destination: "Ichalkaranji - Sangli",
      tripType: "UP_AND_DOWN",
      noOfDays: 1,
      vehicleId: vMH51A9420.id,
      primaryDriverId: dRajgire.id,
      primaryDriverShare: 1.0,
      guestName: "Aniket Sir",
      openingOdometer: 51520,
      closingOdometer: 51695,
      totalKm: 175,
      extraRunningKm: 15,
      extraRunningCharges: 240,
      extraRunningRemarks: "MIDC Shiroli to Ichalkaranji textile park",
      status: "COMPLETED",
    },
    {
      vehicleAdvance: 1200,
      dieselExp1: 1650,
      dieselBillNo1: "HP-1109",
      dieselExp2: 0,
      tollFastagExp: 140,
      lunchDinnerExp: 300,
      hamaliExp: 0,
      driverCharges1: 850,
      driverCharges2: 0,
      otherMiscExp: 50,
      freightChargesBilled: 4740,
      freightPaidAmount: 0,
    }
  );

  const t8 = await createTripWithExpense(
    {
      serialNo: 5,
      firmId: harshad.id,
      tripDate: addDays(now, -3),
      tripCategory: "FREIGHT",
      clientId: cTvsHosur.id,
      origin: "Jaysingpur",
      destination: "Bangalore (Hosur)",
      tripType: "ONE_WAY",
      noOfDays: 2,
      vehicleId: vMH09GW8971.id,
      primaryDriverId: dRaju.id,
      primaryDriverShare: 1.0,
      secondaryDriverId: dSandip.id,
      secondaryDriverShare: 0.5,
      loadUnitCount: 12,
      lrNumber: "HR-LR-1043",
      podVerified: false,
      status: "COMPLETED",
    },
    {
      vehicleAdvance: 16000,
      dieselExp1: 12800,
      dieselBillNo1: "HP-4509",
      dieselExp2: 8100,
      dieselBillNo2: "IOC-8995",
      tollFastagExp: 2450,
      lunchDinnerExp: 1250,
      hamaliExp: 1800,
      driverCharges1: 2500,
      driverCharges2: 1100,
      otherMiscExp: 350,
      freightChargesBilled: 42000,
      freightPaidAmount: 0,
    }
  );

  const t9 = await createTripWithExpense(
    {
      serialNo: 4,
      firmId: yogesh.id,
      tripDate: addDays(now, -2),
      tripCategory: "SPECIAL_DUTY",
      clientId: cTvsMysore.id,
      origin: "Jaysingpur",
      destination: "Bangalore Airport - Mysore",
      tripType: "MULTI_DAY",
      noOfDays: 2,
      vehicleId: vMH51A9420.id,
      primaryDriverId: dRajgire.id,
      primaryDriverShare: 1.0,
      guestName: "HR Madam & Rohit Sir",
      openingOdometer: 51695,
      closingOdometer: 52590,
      totalKm: 895,
      extraRunningKm: 45,
      extraRunningCharges: 720,
      extraRunningRemarks: "Airport pickup + Mysore plant visit",
      status: "BILLED",
    },
    {
      vehicleAdvance: 8000,
      dieselExp1: 5400,
      dieselBillNo1: "BP-4120",
      dieselExp2: 2600,
      dieselBillNo2: "HP-7712",
      tollFastagExp: 1220,
      lunchDinnerExp: 1150,
      hamaliExp: 0,
      driverCharges1: 1800,
      driverCharges2: 0,
      otherMiscExp: 200,
      freightChargesBilled: 21500,
      freightPaidAmount: 10000,
    }
  );

  const t10 = await createTripWithExpense(
    {
      serialNo: 6,
      firmId: harshad.id,
      tripDate: now,
      tripCategory: "FREIGHT",
      clientId: cTvsMysore.id,
      origin: "Jaysingpur",
      destination: "Mysore",
      tripType: "ONE_WAY",
      noOfDays: 2,
      vehicleId: vMH51C8971.id,
      primaryDriverId: dBasu.id,
      primaryDriverShare: 1.0,
      loadUnitCount: 9,
      lrNumber: "HR-LR-1044",
      podVerified: false,
      status: "DISPATCHED",
    },
    {
      vehicleAdvance: 15000,
      dieselExp1: 9800,
      dieselBillNo1: "HP-4601",
      dieselExp2: 0,
      tollFastagExp: 1950,
      lunchDinnerExp: 900,
      hamaliExp: 1400,
      driverCharges1: 2400,
      driverCharges2: 0,
      otherMiscExp: 0,
      freightChargesBilled: 36000,
      freightPaidAmount: 0,
    }
  );

  // 6. Pre-generated Payment Vouchers (for both Harshad Roadlines & Yogesh Roadlines)
  await prisma.paymentVoucher.create({
    data: {
      voucherNo: "HR-0001",
      voucherDate: t1.tripDate,
      firmId: harshad.id,
      tripId: t1.id,
      vehicleNumber: t1.vehicle.registrationNumber,
      voucherType: "DIESEL_PAYMENT",
      narration: `Being paid diesel bill no. ${t1.expense?.dieselBillNo1} & ${t1.expense?.dieselBillNo2} for trip ${t1.origin} to ${t1.destination}`,
      debitItems: [
        {
          accountHead: `Diesel Expenses (Bill ${t1.expense?.dieselBillNo1})`,
          amount: t1.expense?.dieselExp1 ?? 0,
        },
        {
          accountHead: `Diesel Expenses (Bill ${t1.expense?.dieselBillNo2})`,
          amount: t1.expense?.dieselExp2 ?? 0,
        },
      ],
      creditAccount: harshad.defaultBankName, // FEDERAL BANK
      totalAmount:
        (t1.expense?.dieselExp1 ?? 0) + (t1.expense?.dieselExp2 ?? 0),
      preparedBy: "Accountant",
      receiverName: t1.primaryDriver.name,
    },
  });

  await prisma.paymentVoucher.create({
    data: {
      voucherNo: "HR-0002",
      voucherDate: t1.tripDate,
      firmId: harshad.id,
      tripId: t1.id,
      vehicleNumber: t1.vehicle.registrationNumber,
      voucherType: "TRIP_EXPENSE_PAYMENT",
      narration: `Being expenses incurred for the trip ${t1.origin} to ${t1.destination}`,
      debitItems: [
        { accountHead: "Driver charges", amount: t1.expense?.driverCharges1 ?? 0 },
        { accountHead: "Toll Charges cash", amount: t1.expense?.tollFastagExp ?? 0 },
        { accountHead: "Lunch expenses", amount: t1.expense?.lunchDinnerExp ?? 0 },
        { accountHead: "Hamali charges", amount: t1.expense?.hamaliExp ?? 0 },
        { accountHead: "Other Misc expenses", amount: t1.expense?.otherMiscExp ?? 0 },
      ],
      creditAccount: "CASH",
      totalAmount:
        (t1.expense?.driverCharges1 ?? 0) +
        (t1.expense?.tollFastagExp ?? 0) +
        (t1.expense?.lunchDinnerExp ?? 0) +
        (t1.expense?.hamaliExp ?? 0) +
        (t1.expense?.otherMiscExp ?? 0),
      preparedBy: "Accountant",
      receiverName: t1.primaryDriver.name,
    },
  });

  await prisma.paymentVoucher.create({
    data: {
      voucherNo: "YR-0001",
      voucherDate: t5.tripDate,
      firmId: yogesh.id,
      tripId: t5.id,
      vehicleNumber: t5.vehicle.registrationNumber,
      voucherType: "DIESEL_PAYMENT",
      narration: `Being paid diesel bill no. ${t5.expense?.dieselBillNo1} & ${t5.expense?.dieselBillNo2} for trip ${t5.origin} to ${t5.destination}`,
      debitItems: [
        {
          accountHead: `Diesel Expenses (Bill ${t5.expense?.dieselBillNo1})`,
          amount: t5.expense?.dieselExp1 ?? 0,
        },
        {
          accountHead: `Diesel Expenses (Bill ${t5.expense?.dieselBillNo2})`,
          amount: t5.expense?.dieselExp2 ?? 0,
        },
      ],
      creditAccount: yogesh.defaultBankName, // ICICI BANK
      totalAmount:
        (t5.expense?.dieselExp1 ?? 0) + (t5.expense?.dieselExp2 ?? 0),
      preparedBy: "Accountant",
      receiverName: t5.primaryDriver.name,
    },
  });

  await prisma.paymentVoucher.create({
    data: {
      voucherNo: "YR-0002",
      voucherDate: t5.tripDate,
      firmId: yogesh.id,
      tripId: t5.id,
      vehicleNumber: t5.vehicle.registrationNumber,
      voucherType: "TRIP_EXPENSE_PAYMENT",
      narration: `Being expenses incurred for the trip ${t5.origin} to ${t5.destination}`,
      debitItems: [
        { accountHead: "Driver charges", amount: t5.expense?.driverCharges1 ?? 0 },
        { accountHead: "Toll Charges cash", amount: t5.expense?.tollFastagExp ?? 0 },
        { accountHead: "Lunch expenses", amount: t5.expense?.lunchDinnerExp ?? 0 },
        { accountHead: "Hamali charges", amount: t5.expense?.hamaliExp ?? 0 },
        { accountHead: "Other Misc expenses", amount: t5.expense?.otherMiscExp ?? 0 },
      ],
      creditAccount: "CASH",
      totalAmount:
        (t5.expense?.driverCharges1 ?? 0) +
        (t5.expense?.tollFastagExp ?? 0) +
        (t5.expense?.lunchDinnerExp ?? 0) +
        (t5.expense?.hamaliExp ?? 0) +
        (t5.expense?.otherMiscExp ?? 0),
      preparedBy: "Accountant",
      receiverName: t5.primaryDriver.name,
    },
  });

  console.log("Seed completed: 2 firms, 6 vehicles, 8 drivers, 5 clients, 10 trips, 4 vouchers.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
