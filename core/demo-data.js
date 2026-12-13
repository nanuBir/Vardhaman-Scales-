// ============================================================
// Demo data generator — realistic 60 days of shop activity
// ------------------------------------------------------------
// Everything created here is tagged `isDemo: true` and stored
// separately in localStorage, so reports can be tested without
// ever touching real records. Removing demo data deletes only
// the tagged set.
// ============================================================

const STORAGE_KEY = "sb_demo_v1";
const DEMO_DAYS = 60;
const DEMO_TAG = true;

let cache = null;

/* ---------------- seeded random (stable charts) ---------------- */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20260613);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const between = (min, max) => min + rand() * (max - min);
const int = (min, max) => Math.floor(between(min, max + 1));
const money = (min, max, step = 10) => Math.round(between(min, max) / step) * step;
const pad = (n, len = 2) => String(n).padStart(len, "0");
const iso = (d) => new Date(d).toISOString();
const dayKey = (d) => {
  const date = new Date(d);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};
const startOfDay = (d) => {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date;
};
const addDays = (d, n) => {
  const date = new Date(d);
  date.setDate(date.getDate() + n);
  return date;
};

/* ---------------- reference data ---------------- */
const PRODUCTS = [
  ["Digital Table Scale 30kg", "Table Scales", "Vardhaman", 2500, 3800, 4500],
  ["Table Top Scale 10kg", "Table Scales", "Phoenix", 1800, 2800, 3200],
  ["Crane Scale 500kg", "Heavy Scales", "Vardhaman", 8500, 12500, 14000],
  ["Platform Scale 100kg", "Platform Scales", "Apex", 4200, 6500, 7400],
  ["Platform Scale 200kg", "Platform Scales", "Apex", 6200, 9200, 10500],
  ["Weighing Indicator LED", "Indicators", "Phoenix", 900, 1600, 1900],
  ["Weighing Indicator LCD", "Indicators", "Vardhaman", 1100, 1900, 2200],
  ["Load Cell 50kg", "Spare Parts", "Kaveri", 650, 1200, 1400],
  ["Load Cell 200kg", "Spare Parts", "Kaveri", 950, 1700, 1950],
  ["Digital Kitchen Scale 5kg", "Table Scales", "Phoenix", 420, 850, 990],
  ["Price Computing Scale", "Table Scales", "Apex", 3200, 4900, 5600],
  ["Printer Paper Roll 58mm", "Accessories", "Generic", 25, 60, 80],
  ["Battery 6V 4.5Ah", "Accessories", "Exide", 280, 520, 620],
  ["Stainless Pan 30x40", "Spare Parts", "Local", 700, 1250, 1450]
];

const CUSTOMER_NAMES = [
  "Rahul Sharma", "Amit Patel", "Sneha Kulkarni", "Vijay Deshmukh", "Priya Nair",
  "Mohammed Ansari", "Anita Joshi", "Sandeep Yadav", "Kiran Pawar", "Deepak Gupta",
  "Farhan Qureshi", "Meera Iyer", "Suresh Chavan", "Neha Agarwal", "Rakesh Singh", "Pooja More"
];

const MODELS = [
  "Vardhaman Table Scale 30kg", "Phoenix Platform 100kg", "Crane Scale 500kg",
  "Price Computing Scale", "Apex Platform 200kg", "Weighing Indicator LED",
  "Digital Kitchen Scale 5kg", "Vardhaman Table Scale 50kg"
];

const PROBLEMS = [
  "Display flickering", "Load cell drift / unstable reading", "Not powering on",
  "Printer jam / paper feed", "Battery not charging", "Calibration error",
  "Beep error E04", "Pan cracked", "Overload error on startup"
];

const ENGINEERS = ["Ravi Kumar", "Suresh Patil", "Imran Shaikh"];
const PARTNERS = ["Porter", "Delhivery", "DTDC", "India Post", "Blue Dart"];
const CITIES = ["Mumbai", "Pune", "Nashik", "Nagpur", "Delhi", "Surat", "Indore", "Hyderabad"];
const EXPENSE_TYPES = [
  ["Transport", 200, 900], ["Packaging", 150, 500], ["Tea & Snacks", 100, 300],
  ["Shop Repairs", 300, 1500], ["Marketing", 500, 2000], ["Courier", 100, 400]
];

/* ---------------- generators ---------------- */
function makeProducts() {
  return PRODUCTS.map(([name, category, brand, purchasePrice, sellingPrice, mrp], i) => ({
    id: `demo-p${i + 1}`,
    name,
    sku: `DSC-${pad(i + 1, 3)}`,
    barcode: `89012345${pad(700 + i, 5)}`,
    brand,
    category,
    unit: "pcs",
    purchasePrice,
    sellingPrice,
    mrp,
    stockQty: int(0, 22),
    minStock: int(3, 6),
    rack: `D-${int(1, 4)}`,
    serialTracked: i === 2,
    active: true,
    createdAt: iso(addDays(new Date(), -DEMO_DAYS - 20)),
    isDemo: DEMO_TAG
  }));
}

function makeCustomers() {
  return CUSTOMER_NAMES.map((name, i) => ({
    id: `demo-c${i + 1}`,
    name,
    mobile: `9${int(100000000, 899999999)}`,
    address: `${int(1, 90)} ${pick(["Market Road", "Station Road", "MG Road", "Industrial Area", "Gandhi Chowk"])}, ${pick(CITIES)}`,
    gstin: "",
    tags: ["Demo"],
    notes: "",
    openingBalance: 0,
    totalBusiness: 0,
    totalDue: 0,
    createdAt: iso(addDays(new Date(), -DEMO_DAYS - 10)),
    isDemo: DEMO_TAG
  }));
}

function makeSales(products, customers, start) {
  const sales = [];
  let counter = 0;

  for (let d = 0; d < DEMO_DAYS; d++) {
    const date = addDays(start, d);
    const weekday = date.getDay();
    // Busier on weekdays, quieter on Sunday (0)
    const count = weekday === 0 ? int(1, 3) : int(3, 7);

    for (let s = 0; s < count; s++) {
      counter += 1;
      const customer = pick(customers);
      const lineCount = int(1, 3);
      const items = [];
      const used = new Set();

      for (let l = 0; l < lineCount; l++) {
        const product = pick(products);
        if (used.has(product.id)) continue;
        used.add(product.id);
        const qty = product.sellingPrice > 5000 ? 1 : int(1, 3);
        const price = Math.round(product.sellingPrice * between(0.96, 1.0) / 10) * 10;
        items.push({ productId: product.id, name: product.name, qty, price });
      }

      const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
      const discount = rand() > 0.72 ? money(50, 400, 50) : 0;
      const total = Math.max(0, subtotal - discount);
      const modeRoll = rand();
      const paymentMode = modeRoll < 0.42 ? "UPI" : modeRoll < 0.7 ? "Cash" : modeRoll < 0.86 ? "Card" : "Due";

      const hour = int(9, 20);
      const createdAt = new Date(date);
      createdAt.setHours(hour, int(0, 59), int(0, 59), 0);

      sales.push({
        id: `demo-s${counter}`,
        invoiceNo: `DINV-${pad(counter, 4)}`,
        customerId: customer.id,
        customerName: customer.name,
        mobile: customer.mobile,
        items,
        subtotal,
        discount,
        total,
        paymentMode,
        received: paymentMode === "Due" ? 0 : total,
        balance: paymentMode === "Due" ? total : 0,
        status: "Completed",
        createdAt: iso(createdAt),
        dueDate: paymentMode === "Due" ? iso(addDays(createdAt, 15)) : null,
        isDemo: DEMO_TAG
      });
    }
  }

  // roll up customer business / dues so party reports stay believable
  sales.forEach((sale) => {
    const customer = customers.find((c) => c.id === sale.customerId);
    if (!customer) return;
    customer.totalBusiness += sale.total;
    customer.totalDue += sale.balance;
  });

  return sales;
}

function makeExpenses(start) {
  const expenses = [];

  for (let d = 0; d < DEMO_DAYS; d++) {
    const date = addDays(start, d);
    const dom = date.getDate();

    if (dom === 1) {
      expenses.push({
        id: `demo-e-rent-${d}`,
        category: "Rent",
        note: "Shop rent (monthly)",
        amount: 18000,
        date: iso(date),
        isDemo: DEMO_TAG
      });
    }
    if (dom === 5) {
      expenses.push({
        id: `demo-e-salary-${d}`,
        category: "Salary",
        note: "Staff salary (monthly)",
        amount: 46500,
        date: iso(date),
        isDemo: DEMO_TAG
      });
    }
    if (dom === 8) {
      expenses.push({
        id: `demo-e-power-${d}`,
        category: "Electricity",
        note: "MSEB bill",
        amount: money(1800, 3600, 100),
        date: iso(date),
        isDemo: DEMO_TAG
      });
    }

    const extraCount = int(0, 2);
    for (let e = 0; e < extraCount; e++) {
      const [category, min, max] = pick(EXPENSE_TYPES);
      expenses.push({
        id: `demo-e-${d}-${e}`,
        category,
        note: category,
        amount: money(min, max, 10),
        date: iso(date),
        isDemo: DEMO_TAG
      });
    }
  }

  return expenses;
}

function makeTickets(customers, start) {
  const tickets = [];
  const now = new Date();

  for (let i = 0; i < 72; i++) {
    const created = addDays(start, int(0, DEMO_DAYS - 1));
    created.setHours(int(9, 19), int(0, 59), 0, 0);

    const roll = rand();
    let status;
    if (roll < 0.6) status = "Delivered";
    else if (roll < 0.7) status = "Ready";
    else if (roll < 0.84) status = "In Repair";
    else if (roll < 0.92) status = "Waiting for Parts";
    else status = "Received";

    const model = pick(MODELS);
    const customer = pick(customers);
    const engineer = pick(ENGINEERS);
    const estimateAmount = money(350, 6500, 50);
    const expected = addDays(created, int(3, 7));
    let deliveredAt = null;

    if (status === "Delivered") {
      const candidate = addDays(created, int(1, 9));
      deliveredAt = candidate > now ? now : candidate;
    }

    const timeline = [
      { status: "Received", note: "Ticket created", by: "Staff", at: iso(created) }
    ];
    if (status !== "Received") {
      timeline.push({ status, note: "Demo workflow update", by: engineer, at: iso(deliveredAt || addDays(created, int(1, 3))) });
    }

    tickets.push({
      id: `demo-t${i + 1}`,
      serviceNo: `#${pad(200 + i, 4)}`,
      customerId: customer.id,
      customerName: customer.name,
      mobile: customer.mobile,
      model,
      brand: model.split(" ")[0],
      problem: pick(PROBLEMS),
      accessories: rand() > 0.6 ? "Adapter, Pan" : "",
      estimateAmount,
      advancePaid: rand() > 0.7 ? money(100, 1000, 100) : 0,
      status,
      priority: rand() > 0.82 ? "Urgent" : "Normal",
      engineer,
      trackingToken: `demo${i}${Math.floor(rand() * 10000)}`,
      approvalRecorded: status === "Delivered",
      parts: [],
      photos: [],
      expectedDate: iso(expected),
      createdAt: iso(created),
      deliveredAt: deliveredAt ? iso(deliveredAt) : null,
      timeline,
      isDemo: DEMO_TAG
    });
  }

  return tickets;
}

function makeParcels(customers, start) {
  const parcels = [];
  const now = new Date();

  for (let i = 0; i < 56; i++) {
    const booked = addDays(start, int(0, DEMO_DAYS - 1));
    booked.setHours(int(10, 18), int(0, 59), 0, 0);

    const roll = rand();
    let status;
    if (roll < 0.6) status = "Delivered";
    else if (roll < 0.78) status = "In Transit";
    else if (roll < 0.86) status = "Booked";
    else if (roll < 0.94) status = "Out for Delivery";
    else status = "RTO";

    const expected = addDays(booked, int(2, 6));
    let deliveredAt = null;
    if (status === "Delivered") {
      const candidate = addDays(expected, int(-2, 4));
      deliveredAt = candidate > now ? now : candidate;
    }

    const customer = pick(customers);

    parcels.push({
      id: `demo-par${i + 1}`,
      lrNo: `DLR-${pad(30000 + i, 5)}`,
      partner: pick(PARTNERS),
      customerId: customer.id,
      customerName: customer.name,
      mobile: customer.mobile,
      address: `${int(1, 90)} ${pick(["Market Road", "Station Road", "MG Road"])}`,
      city: pick(CITIES),
      pincode: `4${int(10000, 99999)}`,
      status,
      freight: money(80, 650, 10),
      codAmount: rand() > 0.68 ? money(500, 5000, 100) : 0,
      expectedDate: dayKey(expected),
      createdAt: iso(booked),
      deliveredAt: deliveredAt ? iso(deliveredAt) : null,
      timeline: [
        { status: "Booked", note: "Parcel booked", by: "Staff", at: iso(booked) },
        ...(deliveredAt ? [{ status: "Delivered", note: "Delivered to customer", by: "Courier", at: iso(deliveredAt) }] : [])
      ],
      isDemo: DEMO_TAG
    });
  }

  return parcels;
}

function makePendingOrders(customers, start) {
  const orders = [];
  const now = new Date();

  for (let i = 0; i < 18; i++) {
    const created = addDays(start, int(0, DEMO_DAYS - 1));
    const expected = addDays(created, int(5, 20));
    const roll = rand();
    const status = roll < 0.3 ? "Delivered" : roll < 0.55 ? "Arrived" : roll < 0.8 ? "Ordered from Supplier" : "Pending";
    const customer = pick(customers);
    const product = pick(PRODUCTS);

    orders.push({
      id: `demo-po${i + 1}`,
      customerId: customer.id,
      customerName: customer.name,
      mobile: customer.mobile,
      items: product[0],
      qty: int(1, 3),
      advancePaid: money(200, 3000, 100),
      expectedDate: dayKey(expected),
      priority: rand() > 0.75 ? "Urgent" : "Normal",
      status,
      createdAt: iso(created),
      deliveredAt: status === "Delivered" ? iso(expected > now ? now : expected) : null,
      isDemo: DEMO_TAG
    });
  }

  return orders;
}

function makeSuppliers() {
  return [
    "Vardhaman Weighing Tech", "Apex Scales Importers", "Phoenix Instruments",
    "Kaveri Load Cells", "Exide Batteries", "Shree Packaging"
  ].map((name, i) => ({
    id: `demo-sup${i + 1}`,
    name,
    contactPerson: pick(["Mr. Ramesh", "Mr. Suresh", "Ms. Kavita", "Mr. Imran"]),
    mobile: `9${int(100000000, 899999999)}`,
    address: `Plot ${int(1, 60)}, Industrial Area`,
    payableBalance: money(0, 45000, 500),
    createdAt: iso(addDays(new Date(), -DEMO_DAYS - 30)),
    isDemo: DEMO_TAG
  }));
}

/* ---------------- public API ---------------- */
function generate() {
  const start = startOfDay(addDays(new Date(), -(DEMO_DAYS - 1)));
  const products = makeProducts();
  const customers = makeCustomers();
  const sales = makeSales(products, customers, start);
  const expenses = makeExpenses(start);
  const tickets = makeTickets(customers, start);
  const parcels = makeParcels(customers, start);
  const orders = makePendingOrders(customers, start);
  const suppliers = makeSuppliers();

  return {
    version: 1,
    days: DEMO_DAYS,
    generatedAt: iso(new Date()),
    span: { start: iso(start), end: iso(new Date()) },
    products,
    customers,
    sales,
    expenses,
    tickets,
    parcels,
    orders,
    suppliers
  };
}

function notifyChange() {
  document.dispatchEvent(new CustomEvent("shopdesk:data-changed", { detail: { source: "demo" } }));
}

export function getDemoData() {
  if (cache) return cache;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1) {
        cache = parsed;
        return cache;
      }
    }
  } catch (err) {
    console.warn("Demo data could not be read:", err);
  }

  return null;
}

export function hasDemoData() {
  return !!getDemoData();
}

export function getDemoSummary() {
  const demo = getDemoData();
  if (!demo) return null;
  return {
    days: demo.days,
    generatedAt: demo.generatedAt,
    span: demo.span,
    counts: {
      sales: demo.sales.length,
      tickets: demo.tickets.length,
      parcels: demo.parcels.length,
      orders: demo.orders.length,
      products: demo.products.length,
      customers: demo.customers.length,
      expenses: demo.expenses.length
    }
  };
}

export function loadDemoData() {
  cache = generate();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch (err) {
    console.warn("Demo data could not be persisted (storage full?):", err);
  }
  notifyChange();
  return getDemoSummary();
}

export function removeDemoData() {
  cache = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn("Demo data could not be removed:", err);
  }
  notifyChange();
}

/** Returns only the demo records — helper for cleanup/audit UI. */
export function listDemoRecords() {
  const demo = getDemoData();
  if (!demo) return [];
  return Object.entries(demo)
    .filter(([, value]) => Array.isArray(value))
    .flatMap(([collection, rows]) => rows.map((row) => ({ collection, ...row })));
}

export const DEMO_META = {
  storageKey: STORAGE_KEY,
  days: DEMO_DAYS,
  tag: "isDemo"
};
