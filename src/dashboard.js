export const STORAGE_KEY = "stealth-engine-dashboard-v2";
export const CURRENCIES = ["BDT", "USD", "EUR", "GBP", "INR"];

export const USE_CASES = [
  {
    id: "freelance",
    name: "Freelance services",
    summary: "Track project payments, software costs, and actual net cash flow.",
    counterpartyLabel: "Client",
    workItemLabel: "Project",
    incomeHint: "e.g. Website update invoice paid",
    costHint: "e.g. Design software subscription",
    descriptionHint: "e.g. Landing page delivery, invoice 104",
    phases: [
      {
        name: "Agree on the work",
        description: "Make the project and payment expectations clear before you start.",
        steps: [
          "Define one service, its deliverables, and who it helps.",
          "Agree on scope, price, deadline, and payment terms in writing.",
          "Check the job platform's rules before contacting or accepting a client.",
        ],
      },
      {
        name: "Deliver and record",
        description: "Track money after it is received and costs after they are paid.",
        steps: [
          "Confirm approval before adding work outside the agreed scope.",
          "Record each client payment when it arrives, not when it is promised.",
          "Record paid project costs, including software or subcontracting.",
        ],
      },
      {
        name: "Improve the next project",
        description: "Use actual completed work to make better decisions.",
        steps: [
          "Compare project income with its direct costs and time spent.",
          "Ask permission before sharing a testimonial or client work.",
          "Review local tax and record-keeping obligations for your business.",
        ],
      },
    ],
  },
  {
    id: "tutoring",
    name: "Tutoring or coaching",
    summary: "Monitor lesson fees and teaching costs without keeping learner records here.",
    counterpartyLabel: "Learner / client reference",
    workItemLabel: "Lesson",
    incomeHint: "e.g. Lesson fee received",
    costHint: "e.g. Teaching materials",
    descriptionHint: "e.g. One-hour lesson fee",
    phases: [
      {
        name: "Set up lessons",
        description: "Set expectations with the learner or their guardian before booking.",
        steps: [
          "Agree on lesson length, fee, schedule, and cancellation terms.",
          "Use a neutral reference in this ledger; do not enter a minor's full name.",
          "Keep lesson notes and personal learner information in an appropriate secure system.",
        ],
      },
      {
        name: "Teach and record",
        description: "Reconcile completed lessons with fees actually collected.",
        steps: [
          "Track completed sessions in your teaching calendar.",
          "Record the lesson fee only after you receive the payment.",
          "Record paid materials, connectivity, or travel costs separately.",
        ],
      },
      {
        name: "Review your schedule",
        description: "Check whether your actual schedule and costs are sustainable.",
        steps: [
          "Compare completed lessons with payments received.",
          "Review unpaid or cancelled lessons outside this cash-only ledger.",
          "Protect learner privacy and check any local safeguarding requirements.",
        ],
      },
    ],
  },
  {
    id: "online-shop",
    name: "Small online shop",
    summary: "Track customer payments, stock purchases, packaging, and delivery costs.",
    counterpartyLabel: "Customer / supplier",
    workItemLabel: "Order",
    incomeHint: "e.g. Customer order payment received",
    costHint: "e.g. Stock, packaging, or shipping paid",
    descriptionHint: "e.g. Order reference or stock purchase",
    phases: [
      {
        name: "Price a product",
        description: "Understand direct costs before deciding whether an item is viable.",
        steps: [
          "List the product, supplier, purchase cost, and expected selling price.",
          "Check marketplace and payment-provider fees before setting prices.",
          "Check local product, consumer-protection, and tax rules.",
        ],
      },
      {
        name: "Fulfil and reconcile",
        description: "Record actual cash movement; this is not a stock-management system.",
        steps: [
          "Match completed orders with payments that have settled.",
          "Record stock, packaging, and shipping costs when paid.",
          "Record platform or payment fees separately if you want to measure them.",
        ],
      },
      {
        name: "Review what sells",
        description: "Use your own order and cost records to decide what to improve.",
        steps: [
          "Compare recorded payments with direct product and fulfilment costs.",
          "Check physical stock separately; this app does not track inventory.",
          "Keep customer addresses and order details in your proper order system, not this ledger.",
        ],
      },
    ],
  },
  {
    id: "home-food",
    name: "Home food business",
    summary: "Track paid orders and ingredient, packaging, and delivery expenses.",
    counterpartyLabel: "Customer / supplier",
    workItemLabel: "Food order",
    incomeHint: "e.g. Catering order payment received",
    costHint: "e.g. Ingredients or packaging paid",
    descriptionHint: "e.g. Weekend order or ingredient batch",
    phases: [
      {
        name: "Plan a safe offer",
        description: "Validate demand and costs before taking food orders.",
        steps: [
          "Choose a small menu and calculate ingredient and packaging costs per batch.",
          "Check applicable food-safety, allergen-labeling, and home-business rules locally.",
          "Set a clear order deadline, collection or delivery plan, and price.",
        ],
      },
      {
        name: "Prepare and record",
        description: "Separate completed, paid orders from enquiries or promised payments.",
        steps: [
          "Confirm order quantities, allergens, and collection or delivery details.",
          "Record customer payments only when they are received.",
          "Record ingredient, packaging, and delivery costs when they are paid.",
        ],
      },
      {
        name: "Learn from each batch",
        description: "Review actual costs and operational results before repeating a menu item.",
        steps: [
          "Compare received order payments with recorded direct costs.",
          "Track spoilage or unsold portions in a separate production log.",
          "Review local food-safety, licensing, and tax requirements regularly.",
        ],
      },
    ],
  },
  {
    id: "repair",
    name: "Repair or home services",
    summary: "Track job payments alongside parts, tools, travel, and other costs.",
    counterpartyLabel: "Customer / supplier",
    workItemLabel: "Service call",
    incomeHint: "e.g. Repair invoice payment received",
    costHint: "e.g. Replacement part or travel paid",
    descriptionHint: "e.g. Appliance repair or replacement part",
    phases: [
      {
        name: "Scope the job",
        description: "Set clear expectations before visiting or ordering parts.",
        steps: [
          "Write down the requested work and what is not included.",
          "Share an estimate and get approval before additional chargeable work.",
          "Confirm access, timing, warranty terms, and payment methods.",
        ],
      },
      {
        name: "Complete and reconcile",
        description: "Track received payments and paid job expenses separately.",
        steps: [
          "Record parts, travel, or equipment costs when paid.",
          "Record deposits and final payments separately when each arrives.",
          "Keep job addresses, access codes, and private customer details out of this ledger.",
        ],
      },
      {
        name: "Review service quality",
        description: "Use completed jobs and cost records to improve estimates.",
        steps: [
          "Compare each job's received payments with its recorded direct costs.",
          "Keep warranty follow-ups and unpaid invoices on a separate job board.",
          "Review local permit, insurance, and tax requirements for your trade.",
        ],
      },
    ],
  },
];

export function createInitialDashboardState() {
  return {
    currency: "BDT",
    monthlyGoal: 50000,
    entries: [],
    completedTasks: [],
    workItems: [],
    useCaseId: USE_CASES[0].id,
  };
}

export function loadDashboardState(storageOverride) {
  try {
    const storage = storageOverride ?? window.localStorage;
    const saved = storage.getItem(STORAGE_KEY);
    if (!saved) {
      return { data: createInitialDashboardState(), error: "", canPersist: true };
    }

    const parsed = JSON.parse(saved);
    const validCurrencies = CURRENCIES.includes(parsed?.currency);
    const validGoal = Number.isFinite(parsed?.monthlyGoal) && parsed.monthlyGoal >= 0;
    const validTasks = Array.isArray(parsed?.completedTasks)
      && parsed.completedTasks.every((task) => typeof task === "string");
    const validUseCase = parsed?.useCaseId === undefined
      || USE_CASES.some((useCase) => useCase.id === parsed.useCaseId);
    const validWorkItems = parsed?.workItems === undefined
      || (Array.isArray(parsed.workItems) && parsed.workItems.every((item) => (
        typeof item.id === "string"
        && USE_CASES.some((useCase) => useCase.id === item.useCaseId)
        && typeof item.title === "string"
        && typeof item.client === "string"
        && Number.isFinite(item.expectedAmount)
        && Number.isSafeInteger(Math.round(item.expectedAmount * 100))
        && item.expectedAmount >= 0
        && CURRENCIES.includes(item.currency)
        && /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate)
        && ["new", "scheduled", "in_progress", "completed"].includes(item.status)
      )));
    const validEntries = Array.isArray(parsed?.entries)
      && parsed.entries.every((entry) => (
        typeof entry.id === "string"
        && (entry.type === "income" || entry.type === "expense")
        && Number.isFinite(entry.amount)
        && Number.isSafeInteger(Math.round(entry.amount * 100))
        && entry.amount > 0
        && CURRENCIES.includes(entry.currency)
        && (entry.useCaseId === undefined || USE_CASES.some((useCase) => useCase.id === entry.useCaseId))
        && typeof entry.client === "string"
        && typeof entry.description === "string"
        && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
      ));

    if (!validCurrencies || !validGoal || !validTasks || !validUseCase || !validEntries || !validWorkItems) {
      throw new Error("Saved dashboard data has an invalid format.");
    }

    const useCaseId = parsed.useCaseId ?? USE_CASES[0].id;
    return {
      data: {
        currency: parsed.currency,
        monthlyGoal: parsed.monthlyGoal,
        entries: parsed.entries.map((entry) => ({
          ...entry,
          useCaseId: entry.useCaseId ?? useCaseId,
        })),
        workItems: parsed.workItems ?? [],
        completedTasks: parsed.completedTasks.map((taskId) => (
          /^\d+-\d+$/.test(taskId) ? `${useCaseId}-${taskId}` : taskId
        )),
        useCaseId,
      },
      error: "",
      canPersist: true,
    };
  } catch {
    return {
      data: createInitialDashboardState(),
      error: "Saved data could not be read. Your new changes will be saved after your next edit.",
      canPersist: false,
    };
  }
}

export function getCurrentMonth(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function summarizeEntries(entries, month, currency) {
  const totals = entries.reduce((result, entry) => {
    if (entry.currency !== currency || !entry.date.startsWith(`${month}-`)) return result;
    if (entry.type === "income") result.income += entry.amount;
    if (entry.type === "expense") result.expenses += entry.amount;
    return result;
  }, { income: 0, expenses: 0 });

  totals.income = Math.round(totals.income * 100) / 100;
  totals.expenses = Math.round(totals.expenses * 100) / 100;
  totals.net = Math.round((totals.income - totals.expenses) * 100) / 100;
  return totals;
}

export function summarizeWorkItems(items, useCaseId, currency, today) {
  const openItems = items.filter((item) => (
    item.useCaseId === useCaseId
    && item.currency === currency
    && item.status !== "completed"
  ));
  return {
    openCount: openItems.length,
    openValue: Math.round(openItems.reduce((total, item) => total + item.expectedAmount, 0) * 100) / 100,
    overdueCount: openItems.filter((item) => item.dueDate < today).length,
  };
}

function csvCell(value) {
  const text = String(value);
  const safeText = /^\s*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export function toCsv(entries, workItems = []) {
  const header = ["Record type", "Date", "Type", "Use case", "Customer or reference", "Description", "Amount", "Currency"];
  const rows = entries.map((entry) => [
    "Cash transaction",
    entry.date,
    entry.type,
    USE_CASES.find((useCase) => useCase.id === entry.useCaseId)?.name ?? "Other",
    entry.client,
    entry.description,
    entry.amount,
    entry.currency,
  ]);
  const workRows = workItems.map((item) => [
    "Work item",
    item.dueDate,
    item.status,
    USE_CASES.find((useCase) => useCase.id === item.useCaseId)?.name ?? "Other",
    item.client,
    item.title,
    item.expectedAmount,
    item.currency,
  ]);
  return [header, ...rows, ...workRows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}
