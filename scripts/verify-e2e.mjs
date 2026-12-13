import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const PORT = 3099;
const BASE_URL = `http://127.0.0.1:${PORT}`;

let authCookie = "";

function authFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(authCookie ? { Cookie: authCookie } : {}),
    },
  });
}

async function waitForServer(timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE_URL}/login`);
      if (res.ok) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error("Server did not start in time");
}

async function runTests() {
  console.log("0. Testing Admin Auth Gate (Middleware + Login/Logout)...");
  const unauthApi = await fetch(`${BASE_URL}/api/firms`);
  assert.equal(unauthApi.status, 401, "Unauthenticated /api/firms must return 401");

  const unauthPage = await fetch(`${BASE_URL}/`, { redirect: "manual" });
  assert.equal(unauthPage.status, 307, "Unauthenticated / must redirect to /login");

  const badLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "wrong-password" }),
  });
  assert.equal(badLogin.status, 401, "Wrong password must return 401");

  const goodLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: process.env.ADMIN_USERNAME || "admin",
      password: process.env.ADMIN_PASSWORD || "HarshadYogesh@2026",
    }),
  });
  assert.equal(goodLogin.status, 200, "Valid admin login must return 200");
  const setCookie = goodLogin.headers.get("set-cookie");
  assert.ok(setCookie && setCookie.includes("tms_session="), "Login must set tms_session cookie");
  authCookie = setCookie.split(";")[0];

  console.log("1. Testing Firms API & Firm Switching...");
  const firmsRes = await authFetch(`${BASE_URL}/api/firms`);
  assert.equal(firmsRes.status, 200);
  const firms = await firmsRes.json();
  assert.equal(firms.length, 2);

  const harshad = firms.find((f) => f.name === "Harshad Roadlines");
  const yogesh = firms.find((f) => f.name === "Yogesh Roadlines");
  assert.ok(harshad, "Harshad Roadlines must exist");
  assert.ok(yogesh, "Yogesh Roadlines must exist");
  assert.equal(harshad.defaultBankName, "FEDERAL BANK");
  assert.equal(yogesh.defaultBankName, "ICICI BANK");

  // Verify firm filtering on dashboard
  const dashAllRes = await authFetch(`${BASE_URL}/api/dashboard?firmId=ALL`);
  const dashAll = await dashAllRes.json();
  const dashHarshadRes = await authFetch(`${BASE_URL}/api/dashboard?firmId=${harshad.id}`);
  const dashHarshad = await dashHarshadRes.json();
  const dashYogeshRes = await authFetch(`${BASE_URL}/api/dashboard?firmId=${yogesh.id}`);
  const dashYogesh = await dashYogeshRes.json();

  assert.equal(
    dashAll.kpis.totalTrips,
    dashHarshad.kpis.totalTrips + dashYogesh.kpis.totalTrips,
    "All firms trip count must equal Harshad + Yogesh"
  );

  console.log("2. Testing RTO Expiry Alert counts match seeded dates...");
  assert.ok(dashAll.rtoAlerts.length >= 3, `Expected >= 3 RTO alerts, got ${dashAll.rtoAlerts.length}`);
  const expiredPuc = dashAll.rtoAlerts.find(
    (a) => a.registrationNumber === "MH09GW8971" && a.docField === "pucExpiry"
  );
  assert.ok(expiredPuc && expiredPuc.status === "EXPIRED", "MH09GW8971 PUC must be EXPIRED");
  const expiringIns = dashAll.rtoAlerts.find(
    (a) => a.registrationNumber === "MH51C8971" && a.docField === "insuranceExpiry"
  );
  assert.ok(
    expiringIns && expiringIns.status === "EXPIRING_SOON",
    "MH51C8971 Insurance must be EXPIRING_SOON"
  );

  console.log("3. Testing Freight Trip creation + Expense & Margin calculation...");
  const [vehicles, drivers, clients] = await Promise.all([
    authFetch(`${BASE_URL}/api/vehicles`).then((r) => r.json()),
    authFetch(`${BASE_URL}/api/drivers`).then((r) => r.json()),
    authFetch(`${BASE_URL}/api/clients`).then((r) => r.json()),
  ]);

  const truck = vehicles.find((v) => v.firmId === harshad.id && v.vehicleType === "TRUCK_FREIGHT");
  const car = vehicles.find((v) => v.firmId === yogesh.id && v.vehicleType === "GUEST_CAR");
  const drv1 = drivers[0];
  const drv2 = drivers[1];
  const client = clients[0];

  const freightRes = await authFetch(`${BASE_URL}/api/trips`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firmId: harshad.id,
      tripDate: new Date().toISOString(),
      tripCategory: "FREIGHT",
      clientId: client.id,
      origin: "Jaysingpur",
      destination: "Bangalore (Hosur)",
      vehicleId: truck.id,
      primaryDriverId: drv1.id,
      secondaryDriverId: drv2.id,
      secondaryDriverShare: 0.5,
      loadUnitCount: 12,
      lrNumber: "TEST-LR-001",
      vehicleAdvance: 15000,
      freightChargesBilled: 42000,
    }),
  });
  assert.equal(freightRes.status, 201);
  const createdFreight = await freightRes.json();

  // Log Diesel 1, Diesel 2, Toll, Lunch, Hamali, Driver 1 & 2
  const patchRes = await authFetch(`${BASE_URL}/api/trips/${createdFreight.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      status: "BILLED",
      expense: {
        vehicleAdvance: 15000,
        dieselExp1: 12000,
        dieselBillNo1: "T-HP-101",
        dieselExp2: 8000,
        dieselBillNo2: "T-IOC-202",
        tollFastagExp: 2400,
        lunchDinnerExp: 1200,
        hamaliExp: 1500,
        driverCharges1: 2500,
        driverCharges2: 1100,
        otherMiscExp: 300,
        freightChargesBilled: 42000,
        freightPaidAmount: 20000,
      },
    }),
  });
  assert.equal(patchRes.status, 200);
  const updatedFreight = await patchRes.json();

  // Expected totalTripExpense = 12000 + 8000 + 2400 + 1200 + 1500 + 2500 + 1100 + 300 = 29000
  assert.equal(updatedFreight.expense.totalTripExpense, 29000);
  // Expected freightMargin = 42000 - 29000 = 13000
  assert.equal(updatedFreight.expense.freightMargin, 13000);
  // Expected balanceReceivable = 42000 - 20000 = 22000
  assert.equal(updatedFreight.expense.balanceReceivable, 22000);
  // Expected driverBalanceSettlement = (2500 + 1100 + 2400 + 1200 + 1500) - 15000 = -6300
  assert.equal(updatedFreight.expense.driverBalanceSettlement, -6300);

  console.log("4. Testing Guest Car Trip creation & Odometer auto-calculation...");
  const guestRes = await authFetch(`${BASE_URL}/api/trips`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      firmId: yogesh.id,
      tripDate: new Date().toISOString(),
      tripCategory: "GUEST_CAR",
      clientId: client.id,
      origin: "Saroj",
      destination: "Kolhapur Airport",
      tripType: "UP_AND_DOWN",
      noOfDays: 1,
      vehicleId: car.id,
      primaryDriverId: drv1.id,
      guestName: "Test Guest Sir",
      openingOdometer: 52000,
      closingOdometer: 52185,
      extraRunningKm: 20,
      extraRunningCharges: 360,
      vehicleAdvance: 1500,
      freightChargesBilled: 5000,
    }),
  });
  assert.equal(guestRes.status, 201);
  const createdGuest = await guestRes.json();
  assert.equal(createdGuest.totalKm, 185, "totalKm must auto-compute as closing - opening");

  console.log("5. Testing 1-click Voucher Generation & Printable DOM for Harshad Roadlines...");
  const genHarshadRes = await authFetch(`${BASE_URL}/api/trips/${createdFreight.id}/generate-vouchers`, {
    method: "POST",
  });
  assert.equal(genHarshadRes.status, 201);
  const genHarshad = await genHarshadRes.json();
  assert.equal(genHarshad.vouchers.length, 2, "Should generate Diesel + Trip Expense vouchers");

  const dieselVoucherH = genHarshad.vouchers.find((v) => v.voucherType === "DIESEL_PAYMENT");
  assert.equal(dieselVoucherH.creditAccount, "FEDERAL BANK");

  const printHarshadHtml = await authFetch(`${BASE_URL}/vouchers/${dieselVoucherH.id}/print`).then(
    (r) => r.text()
  );
  assert.ok(printHarshadHtml.includes("Harshad Roadlines"), "Print HTML must show Harshad Roadlines");
  assert.ok(printHarshadHtml.includes("FEDERAL BANK"), "Print HTML must show FEDERAL BANK");
  assert.ok(printHarshadHtml.includes("DEBIT TO"), "Print HTML must show DEBIT TO");
  assert.ok(printHarshadHtml.includes("CREDIT TO"), "Print HTML must show CREDIT TO");

  console.log("6. Testing Printable Voucher DOM for Yogesh Roadlines (ICICI BANK)...");
  const vouchersY = await authFetch(`${BASE_URL}/api/vouchers?firmId=${yogesh.id}`).then((r) =>
    r.json()
  );
  const dieselVoucherY = vouchersY.find((v) => v.voucherType === "DIESEL_PAYMENT");
  assert.ok(dieselVoucherY, "Seeded Yogesh Diesel voucher must exist");
  const printYogeshHtml = await authFetch(`${BASE_URL}/vouchers/${dieselVoucherY.id}/print`).then(
    (r) => r.text()
  );
  assert.ok(printYogeshHtml.includes("Yogesh Roadlines"), "Print HTML must show Yogesh Roadlines");
  assert.ok(printYogeshHtml.includes("ICICI BANK"), "Print HTML must show ICICI BANK");

  console.log("7. Cleaning up test records...");
  for (const v of genHarshad.vouchers) {
    await authFetch(`${BASE_URL}/api/vouchers/${v.id}`, { method: "DELETE" });
  }
  await authFetch(`${BASE_URL}/api/trips/${createdFreight.id}`, { method: "DELETE" });
  await authFetch(`${BASE_URL}/api/trips/${createdGuest.id}`, { method: "DELETE" });

  console.log("ALL E2E VERIFICATION TESTS PASSED!");
}

async function main() {
  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  server.stdout.on("data", (d) => process.stdout.write(`[next] ${d}`));
  server.stderr.on("data", (d) => process.stderr.write(`[next-err] ${d}`));

  try {
    await waitForServer();
    await runTests();
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  console.error("E2E Verification failed:", err);
  process.exit(1);
});
