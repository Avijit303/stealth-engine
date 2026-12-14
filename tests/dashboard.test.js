import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialDashboardState,
  loadDashboardState,
  summarizeEntries,
  summarizeWorkItems,
  toCsv,
  STORAGE_KEY,
} from "../src/dashboard.js";

const makeStorage = (value) => ({
  getItem(key) {
    assert.equal(key, STORAGE_KEY);
    return value;
  },
});

test("loads a valid saved dashboard and falls back when saved data is malformed", () => {
  const saved = {
    currency: "BDT",
    monthlyGoal: 50000,
    entries: [],
    completedTasks: ["0-0"],
  };
  assert.deepEqual(loadDashboardState(makeStorage(JSON.stringify(saved))), {
    data: {
      ...saved,
      completedTasks: ["freelance-0-0"],
      useCaseId: "freelance",
      workItems: [],
    },
    error: "",
    canPersist: true,
  });

  const selectedCase = loadDashboardState(makeStorage(JSON.stringify({
    ...saved,
    useCaseId: "tutoring",
  })));
  assert.equal(selectedCase.data.useCaseId, "tutoring");

  const legacyEntry = {
    id: "payment-1",
    type: "income",
    amount: 125,
    currency: "BDT",
    client: "Client A",
    description: "Completed project",
    date: "2026-12-10",
  };
  const migrated = loadDashboardState(makeStorage(JSON.stringify({
    ...saved,
    entries: [legacyEntry],
  })));
  assert.equal(migrated.data.entries[0].useCaseId, "freelance");

  const unknownCase = loadDashboardState(makeStorage(JSON.stringify({
    ...saved,
    useCaseId: "unknown-business",
  })));
  assert.match(unknownCase.error, /could not be read/i);

  const invalid = loadDashboardState(makeStorage("{broken"));
  assert.deepEqual(invalid.data, createInitialDashboardState());
  assert.match(invalid.error, /could not be read/i);
  assert.equal(invalid.canPersist, false);
});

test("summarizes only the selected month and currency", () => {
  const entries = [
    { type: "income", amount: 1250, currency: "BDT", date: "2026-12-01" },
    { type: "expense", amount: 250, currency: "BDT", date: "2026-12-10" },
    { type: "income", amount: 800, currency: "BDT", date: "2026-11-30" },
    { type: "income", amount: 10, currency: "USD", date: "2026-12-10" },
  ];
  assert.deepEqual(summarizeEntries(entries, "2026-12", "BDT"), {
    income: 1250,
    expenses: 250,
    net: 1000,
  });
  assert.equal(summarizeEntries([
    { type: "expense", amount: 0.1, currency: "BDT", date: "2026-12-10" },
    { type: "income", amount: 0.2, currency: "BDT", date: "2026-12-11" },
  ], "2026-12", "BDT").net, 0.1);
});

test("summarizes open work without counting completed or other-context items", () => {
  const items = [
    { useCaseId: "repair", currency: "BDT", status: "scheduled", expectedAmount: 1200, dueDate: "2026-12-13" },
    { useCaseId: "repair", currency: "BDT", status: "completed", expectedAmount: 300, dueDate: "2026-12-10" },
    { useCaseId: "tutoring", currency: "BDT", status: "new", expectedAmount: 900, dueDate: "2026-12-12" },
    { useCaseId: "repair", currency: "USD", status: "new", expectedAmount: 20, dueDate: "2026-12-11" },
  ];
  assert.deepEqual(summarizeWorkItems(items, "repair", "BDT", "2026-12-14"), {
    openCount: 1,
    openValue: 1200,
    overdueCount: 1,
  });
});

test("exports quoted CSV cells safely, including spreadsheet formula text", () => {
  const csv = toCsv([{
    date: "2026-12-10",
    type: "income",
    useCaseId: "freelance",
    client: 'Acme, "Studio"',
    description: "=HYPERLINK(\"https://example.com\")",
    amount: 1250,
    currency: "BDT",
  }]);
  assert.match(csv, /"Acme, ""Studio"""/);
  assert.match(csv, /"Freelance services"/);
  assert.match(csv, /"'=HYPERLINK/);
  assert.match(toCsv([{
    date: "2026-12-10",
    type: "income",
    client: "",
    description: "  =1+1",
    amount: 1,
    currency: "BDT",
  }]), /"'\s+=1\+1"/);
  assert.match(csv, /\r\n/);

  const combinedCsv = toCsv([], [{
    id: "work-1",
    useCaseId: "repair",
    title: "Replace sink tap",
    client: "Customer A",
    expectedAmount: 1800,
    currency: "BDT",
    dueDate: "2026-12-18",
    status: "scheduled",
  }]);
  assert.match(combinedCsv, /"Work item"/);
  assert.match(combinedCsv, /"Repair or home services"/);
});
