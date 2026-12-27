const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_123";
const BOB_UID = "bob_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

test("Unauthenticated users cannot read or write any collection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const now = new Date(Date.now() - 1000);
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("wallets").get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("transactions").get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("budgets").get());
  await assertFails(
    unauthDb.collection("users").doc(ALICE_UID).collection("wallets").doc("w1").set({
      name: "Cash",
      initialBalance: 0,
      iconKey: "wallet",
      colorHex: "#2BB656",
      walletType: "CASH",
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    })
  );
});

test("Owner can manage user profile and cannot spoof userId or mutate createdAt", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const created = new Date(Date.now() - 10000);
  const updated = new Date(Date.now() - 1000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).set({
      userId: ALICE_UID,
      displayName: "Budi",
      hideBalance: false,
      createdAt: created,
      updatedAt: created,
    })
  );

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      hideBalance: true,
      updatedAt: updated,
    })
  );

  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      createdAt: updated,
      updatedAt: updated,
    })
  );

  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).update({
      isAdmin: true,
      updatedAt: updated,
    })
  );

  await assertFails(aliceDb.collection("users").get());
});

test("Owner can CRUD wallets; cross-user access and invalid payloads fail", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const now = new Date(Date.now() - 5000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").doc("dompet_besar").set({
      name: "Dompet Besar",
      initialBalance: 1500000,
      iconKey: "wallet",
      colorHex: "#E67E22",
      walletType: "CASH",
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").get()
  );

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").doc("dompet_besar").update({
      name: "Dompet Utama",
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  // Reject ghost field / @DocumentId id field
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").doc("bad_wallet").set({
      id: "bad_wallet",
      name: "Bad",
      initialBalance: 0,
      iconKey: "wallet",
      colorHex: "#E67E22",
      walletType: "CASH",
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Cross-user isolation
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("wallets").get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("wallets").doc("dompet_besar").delete());

  // Invalid hex color & walletType
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").doc("bad_color").set({
      name: "Bad Color",
      initialBalance: 0,
      iconKey: "wallet",
      colorHex: "green",
      walletType: "CASH",
      includeInTotal: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  // Delete succeeds for owner
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("wallets").doc("dompet_besar").delete()
  );
});

test("Transactions support EXPENSE, INCOME, TRANSFER and reject invalid states", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const now = new Date(Date.now() - 5000);

  // Valid expense (no toWalletId)
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_exp_1").set({
      type: "EXPENSE",
      amount: 10000,
      walletId: "w1",
      categoryId: "jajan",
      note: "Cilok",
      dateEpochMillis: Date.now(),
      yearMonth: "2026-12",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Valid transfer (different wallets)
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_trf_1").set({
      type: "TRANSFER",
      amount: 250000,
      walletId: "w1",
      toWalletId: "w2",
      categoryId: "transfer",
      note: "Isi GoPay",
      dateEpochMillis: Date.now(),
      yearMonth: "2026-12",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Invalid transfer to same wallet
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_trf_bad").set({
      type: "TRANSFER",
      amount: 10000,
      walletId: "w1",
      toWalletId: "w1",
      categoryId: "transfer",
      note: "Self transfer",
      dateEpochMillis: Date.now(),
      yearMonth: "2026-12",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Invalid zero amount
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_zero").set({
      type: "EXPENSE",
      amount: 0,
      walletId: "w1",
      categoryId: "jajan",
      note: "Zero",
      dateEpochMillis: Date.now(),
      yearMonth: "2026-12",
      createdAt: now,
      updatedAt: now,
    })
  );

  // Invalid future timestamp
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_future").set({
      type: "EXPENSE",
      amount: 5000,
      walletId: "w1",
      categoryId: "jajan",
      note: "Future ts",
      dateEpochMillis: Date.now(),
      yearMonth: "2026-12",
      createdAt: new Date(Date.now() + 60000),
      updatedAt: new Date(Date.now() + 60000),
    })
  );

  // Cross-user read denied
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("transactions").get());

  // Partial update succeeds
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("transactions").doc("tx_exp_1").update({
      amount: 15000,
      note: "Cilok + Es",
      updatedAt: new Date(Date.now() - 1000),
    })
  );
});

test("Budgets CRUD works for owner and rejects negative limits or bad yearMonth", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const now = new Date(Date.now() - 5000);

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("budgets").doc("bud_1").set({
      categoryId: "jajan",
      walletId: "ALL",
      limitAmount: 500000,
      yearMonth: "2026-12",
      repeatMonthly: true,
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("budgets").doc("bud_1").update({
      limitAmount: 750000,
      updatedAt: new Date(Date.now() - 1000),
    })
  );

  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("budgets").doc("bud_bad").set({
      categoryId: "jajan",
      walletId: "ALL",
      limitAmount: -500,
      yearMonth: "2026-12",
      repeatMonthly: false,
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("budgets").doc("bud_bad_ym").set({
      categoryId: "jajan",
      walletId: "ALL",
      limitAmount: 500000,
      yearMonth: "2026-13",
      repeatMonthly: false,
      createdAt: now,
      updatedAt: now,
    })
  );

  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("budgets").get());
});
