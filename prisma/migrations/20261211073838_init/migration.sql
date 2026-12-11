-- CreateTable
CREATE TABLE "Firm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "phoneNumbers" TEXT NOT NULL,
    "defaultBankName" TEXT NOT NULL,
    "voucherPrefix" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "firmId" TEXT NOT NULL,
    "registrationNumber" TEXT NOT NULL,
    "vehicleType" TEXT NOT NULL DEFAULT 'TRUCK_FREIGHT',
    "ownershipType" TEXT NOT NULL DEFAULT 'OWNED',
    "attachedOwnerName" TEXT,
    "currentOdometer" INTEGER NOT NULL DEFAULT 0,
    "fitnessExpiry" DATETIME,
    "pucExpiry" DATETIME,
    "insuranceExpiry" DATETIME,
    "insurancePolicyNo" TEXT,
    "statePermitExpiry" DATETIME,
    "allIndiaPermitExpiry" DATETIME,
    "roadTaxExpiry" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Vehicle_firmId_fkey" FOREIGN KEY ("firmId") REFERENCES "Firm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Driver" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "licenseNumber" TEXT,
    "licenseExpiry" DATETIME,
    "defaultTripAllowance" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "companyName" TEXT NOT NULL,
    "plantLocation" TEXT NOT NULL,
    "standardFreightRate" REAL NOT NULL DEFAULT 0,
    "extraKmRate" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serialNo" INTEGER NOT NULL,
    "firmId" TEXT NOT NULL,
    "tripDate" DATETIME NOT NULL,
    "tripCategory" TEXT NOT NULL DEFAULT 'FREIGHT',
    "clientId" TEXT NOT NULL,
    "origin" TEXT NOT NULL DEFAULT 'Jaysingpur',
    "destination" TEXT NOT NULL,
    "tripType" TEXT NOT NULL DEFAULT 'ONE_WAY',
    "noOfDays" INTEGER NOT NULL DEFAULT 1,
    "vehicleId" TEXT NOT NULL,
    "primaryDriverId" TEXT NOT NULL,
    "primaryDriverShare" REAL NOT NULL DEFAULT 1.0,
    "secondaryDriverId" TEXT,
    "secondaryDriverShare" REAL,
    "loadUnitCount" INTEGER,
    "lrNumber" TEXT,
    "podVerified" BOOLEAN NOT NULL DEFAULT false,
    "guestName" TEXT,
    "openingOdometer" INTEGER,
    "closingOdometer" INTEGER,
    "totalKm" INTEGER,
    "extraRunningKm" INTEGER,
    "extraRunningCharges" REAL,
    "extraRunningRemarks" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DISPATCHED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Trip_firmId_fkey" FOREIGN KEY ("firmId") REFERENCES "Firm" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Trip_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Trip_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "Vehicle" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Trip_primaryDriverId_fkey" FOREIGN KEY ("primaryDriverId") REFERENCES "Driver" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Trip_secondaryDriverId_fkey" FOREIGN KEY ("secondaryDriverId") REFERENCES "Driver" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TripExpenseAndBilling" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tripId" TEXT NOT NULL,
    "vehicleAdvance" REAL NOT NULL DEFAULT 0,
    "dieselExp1" REAL NOT NULL DEFAULT 0,
    "dieselBillNo1" TEXT,
    "dieselExp2" REAL NOT NULL DEFAULT 0,
    "dieselBillNo2" TEXT,
    "tollFastagExp" REAL NOT NULL DEFAULT 0,
    "lunchDinnerExp" REAL NOT NULL DEFAULT 0,
    "hamaliExp" REAL NOT NULL DEFAULT 0,
    "driverCharges1" REAL NOT NULL DEFAULT 0,
    "driverCharges2" REAL NOT NULL DEFAULT 0,
    "otherMiscExp" REAL NOT NULL DEFAULT 0,
    "totalTripExpense" REAL NOT NULL DEFAULT 0,
    "freightChargesBilled" REAL NOT NULL DEFAULT 0,
    "freightMargin" REAL NOT NULL DEFAULT 0,
    "freightPaidAmount" REAL NOT NULL DEFAULT 0,
    "balanceReceivable" REAL NOT NULL DEFAULT 0,
    "driverBalanceSettlement" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TripExpenseAndBilling_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PaymentVoucher" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "voucherNo" TEXT NOT NULL,
    "voucherDate" DATETIME NOT NULL,
    "firmId" TEXT NOT NULL,
    "tripId" TEXT,
    "vehicleNumber" TEXT NOT NULL,
    "voucherType" TEXT NOT NULL DEFAULT 'TRIP_EXPENSE_PAYMENT',
    "narration" TEXT NOT NULL,
    "debitItems" JSONB NOT NULL,
    "creditAccount" TEXT NOT NULL,
    "totalAmount" REAL NOT NULL,
    "preparedBy" TEXT NOT NULL DEFAULT 'Accountant',
    "receiverName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PaymentVoucher_firmId_fkey" FOREIGN KEY ("firmId") REFERENCES "Firm" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PaymentVoucher_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Firm_name_key" ON "Firm"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_registrationNumber_key" ON "Vehicle"("registrationNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Client_companyName_plantLocation_key" ON "Client"("companyName", "plantLocation");

-- CreateIndex
CREATE UNIQUE INDEX "TripExpenseAndBilling_tripId_key" ON "TripExpenseAndBilling"("tripId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentVoucher_firmId_voucherNo_key" ON "PaymentVoucher"("firmId", "voucherNo");
