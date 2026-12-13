// ============================================================
// Analytics data layer — one place that reads the stores,
// merges optional demo data, and produces reusable dailyStats
// summaries so charts never re-scan collections on every render.
//
// Flow: stores + demo -> merged (memoised) -> dailyStats (memoised,
// also persisted per data signature) -> range slice -> chart context.
// ============================================================

import { getSales } from "../../sales/sales.js";
import { getProducts } from "../../inventory/products.js";
import { getTickets } from "../../service/service.js";
import { getParcels } from "../../parcels/parcels.js";
import { getPendingOrders } from "../../pending-orders/pending-orders.js";
import { getCustomers } from "../../customers/customers.js";
import { getSuppliersList } from "../../suppliers/suppliers.js";
import { getExpenses } from "../../expenses/expenses.js";
import { getDemoData, DEMO_META } from "../../../core/demo-data.js";
import { getChartTheme } from "../../../core/chart-theme.js";
import {
  addDays,
  clampDate,
  dayKey,
  daysBetween,
  percentChange,
  startOfDay,
  sum
} from "./chart-utils.js";

const DAILY_STATS_KEY = "sb_daily_stats_v1";
const MAX_DAYS = 400;
const MAX_CONTEXTS = 12;

export const RANGES = [
  { key: "7d", label: "7D", days: 7 },
  { key: "30d", label: "30D", days: 30 },
  { key: "90d", label: "90D", days: 90 },
  { key: "1y", label: "1Y", days: 365 },
  { key: "custom", label: "Custom" }
];

let mergedCache = { signature: null, data: null };
let daysCache = { signature: null, days: null };
const contextCache = new Map();

/* ---------------- merge real + demo ---------------- */
function signatureOf(parts) {
  return parts.map((list) => {
    if (!list || !list.length) return "0";
    const last = list[list.length - 1];
    return `${list.length}:${last?.createdAt || last?.date || last?.id || ""}`;
  }).join("|");
}

function readMerged() {
  const demo = getDemoData();

  const real = {
    sales: getSales(),
    products: getProducts(),
    tickets: getTickets(),
    parcels: getParcels(),
    orders: getPendingOrders(),
    customers: getCustomers(),
    suppliers: getSuppliersList(),
    expenses: getExpenses()
  };

  const signature = [
    signatureOf(real.sales),
    signatureOf(real.products),
    signatureOf(real.tickets),
    signatureOf(real.parcels),
    signatureOf(real.orders),
    signatureOf(real.customers),
    signatureOf(real.suppliers),
    signatureOf(real.expenses),
    demo ? demo.generatedAt : "no-demo"
  ].join("::");

  if (mergedCache.signature === signature && mergedCache.data) {
    return mergedCache.data;
  }

  const demoRows = demo || {};
  const data = {
    sales: [...real.sales, ...(demoRows.sales || [])],
    products: [...real.products, ...(demoRows.products || [])],
    tickets: [...real.tickets, ...(demoRows.tickets || [])],
    parcels: [...real.parcels, ...(demoRows.parcels || [])],
    orders: [...real.orders, ...(demoRows.orders || [])],
    customers: [...real.customers, ...(demoRows.customers || [])],
    suppliers: [...real.suppliers, ...(demoRows.suppliers || [])],
    expenses: [...real.expenses, ...(demoRows.expenses || [])]
  };

  mergedCache = { signature, data };
  daysCache = { signature: null, days: null };
  contextCache.clear();

  return data;
}

/* ---------------- daily summary (memoised + persisted) ---------------- */
function emptyDay(key) {
  return {
    key,
    salesRevenue: 0,
    serviceRevenue: 0,
    revenue: 0,
    cogs: 0,
    expenses: 0,
    profit: 0,
    cashIn: 0,
    cashOut: 0,
    open: 0,
    close: 0,
    high: 0,
    low: 0,
    salesCount: 0,
    servicesDelivered: 0
  };
}

function buildDailyStats(data, signature) {
  const today = startOfDay(new Date());
  const start = addDays(today, -(MAX_DAYS - 1));
  const stats = new Map();
  const productsById = new Map(data.products.map((p) => [p.id, p]));

  // 1. Seed every day so gaps are explicit zeros (not missing data).
  for (let i = 0; i < MAX_DAYS; i++) {
    const key = dayKey(addDays(start, i));
    stats.set(key, emptyDay(key));
  }

  // 2. Sales revenue + COGS
  data.sales.forEach((sale) => {
    if (!sale.createdAt || sale.status === "Void" || sale.isDeleted) return;
    const key = dayKey(sale.createdAt);
    const day = stats.get(key);
    if (!day) return;

    const items = Array.isArray(sale.items) ? sale.items : [];
    const cogs = items.reduce((acc, item) => {
      const product = productsById.get(item.productId);
      const unitCost = product?.purchasePrice ?? (item.price || 0) * 0.7;
      return acc + (Number(item.qty) || 0) * unitCost;
    }, 0);

    const total = Number(sale.total) || 0;
    const received = sale.received !== undefined ? Number(sale.received) || 0 : (sale.paymentMode === "Due" ? 0 : total);

    day.salesRevenue += total;
    day.revenue += total;
    day.cogs += cogs;
    day.cashIn += received;
    day.salesCount += 1;
  });

  // 3. Delivered service revenue
  data.tickets.forEach((ticket) => {
    if (ticket.status !== "Delivered") return;
    const deliveredAt = ticket.deliveredAt || ticket.updatedAt ||
      ticket.timeline?.find((t) => t.status === "Delivered")?.at;
    if (!deliveredAt) return;
    const day = stats.get(dayKey(deliveredAt));
    if (!day) return;

    const amount = Number(ticket.estimateAmount) || 0;
    day.serviceRevenue += amount;
    day.revenue += amount;
    day.cashIn += amount;
    day.servicesDelivered += 1;
  });

  // 4. Expenses
  data.expenses.forEach((expense) => {
    const date = expense.date || expense.createdAt;
    if (!date) return;
    const day = stats.get(dayKey(date));
    if (!day) return;
    const amount = Number(expense.amount) || 0;
    day.expenses += amount;
    day.cashOut += amount;
  });

  // 5. Derive profit, cash closing and candle high/low
  let running = 0;
  const days = [];
  for (let i = 0; i < MAX_DAYS; i++) {
    const key = dayKey(addDays(start, i));
    const day = stats.get(key);
    const open = running;
    day.profit = day.revenue - day.cogs - day.expenses;
    day.cashOut += day.cogs;
    day.close = running + day.cashIn - day.cashOut;

    const swing = Math.max(day.cashIn, day.cashOut) * 0.22;
    day.open = open;
    day.high = Math.max(open, day.close) + swing * 0.7;
    day.low = Math.min(open, day.close) - swing * 0.45;

    running = day.close;
    days.push(day);
  }

  const payload = { signature, days };
  try {
    localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn("dailyStats could not be persisted:", err);
  }

  return days;
}

function readDailyStats(data) {
  const signature = signatureOf(data.sales) + "|" + (getDemoData()?.generatedAt || "no-demo");

  if (daysCache.signature === signature && daysCache.days) {
    return daysCache.days;
  }

  try {
    const raw = localStorage.getItem(DAILY_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.signature === signature && Array.isArray(parsed.days)) {
        daysCache = { signature, days: parsed.days };
        return daysCache.days;
      }
    }
  } catch (err) {
    // Corrupt cache — rebuild below.
  }

  const days = buildDailyStats(data, signature);
  daysCache = { signature, days };
  return days;
}

/* ---------------- range helpers ---------------- */
export function resolveRange({ rangeKey = "30d", customStart, customEnd } = {}) {
  const today = startOfDay(new Date());

  if (rangeKey === "custom" && customStart && customEnd) {
    let start = startOfDay(customStart);
    let end = startOfDay(customEnd);
    if (end < start) [start, end] = [end, start];
    // Never show more than two years, keeps charts readable.
    const maxStart = addDays(end, -729);
    start = clampDate(start, maxStart, end);
    return {
      rangeKey,
      label: "Custom",
      start,
      end,
      days: daysBetween(start, end) + 1
    };
  }

  const preset = RANGES.find((r) => r.key === rangeKey) || RANGES[1];
  const days = preset.days || 30;
  return {
    rangeKey: preset.key,
    label: preset.label,
    start: addDays(today, -(days - 1)),
    end: today,
    days
  };
}

function sliceDays(days, start, end) {
  const startKey = dayKey(start);
  const endKey = dayKey(end);
  return days.filter((day) => day.key >= startKey && day.key <= endKey);
}

function isInside(isoValue, start, end) {
  if (!isoValue) return false;
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return false;
  return date >= start && date <= end;
}

function addDaysToEnd(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function totalsOf(days) {
  return {
    revenue: sum(days, (d) => d.revenue),
    salesRevenue: sum(days, (d) => d.salesRevenue),
    serviceRevenue: sum(days, (d) => d.serviceRevenue),
    cogs: sum(days, (d) => d.cogs),
    expenses: sum(days, (d) => d.expenses),
    profit: sum(days, (d) => d.profit),
    cashIn: sum(days, (d) => d.cashIn),
    cashOut: sum(days, (d) => d.cashOut),
    salesCount: sum(days, (d) => d.salesCount),
    servicesDelivered: sum(days, (d) => d.servicesDelivered)
  };
}

function kpiItem(key, label, value, previous, spark, format, options = {}) {
  return {
    key,
    label,
    value,
    previous,
    change: previous === null || previous === undefined ? null : percentChange(value, previous),
    spark,
    format,
    invert: !!options.invert,
    hint: options.hint || ""
  };
}

/* ---------------- public context builder ---------------- */
export function getReportContext({
  rangeKey = "30d",
  customStart = null,
  customEnd = null,
  compare = false
} = {}) {
  const data = readMerged();
  const daysAll = readDailyStats(data);
  const range = resolveRange({ rangeKey, customStart, customEnd });
  const end = addDaysToEnd(range.end);
  const cacheKey = `${rangeKey}|${range.start.toISOString()}|${range.end.toISOString()}|${compare}`;

  if (contextCache.has(cacheKey)) {
    return contextCache.get(cacheKey);
  }

  const days = sliceDays(daysAll, range.start, range.end);
  const prevStart = addDays(range.start, -range.days);
  const prevEnd = addDays(range.start, -1);
  const prevDaily = compare ? sliceDays(daysAll, prevStart, prevEnd) : [];

  const records = {
    sales: data.sales.filter((s) => !s.isDeleted && isInside(s.createdAt, range.start, end)),
    tickets: data.tickets.filter((t) => !t.isDeleted && (
      isInside(t.createdAt, range.start, end) ||
      isInside(t.deliveredAt, range.start, end)
    )),
    parcels: data.parcels.filter((p) => !p.isDeleted && (
      isInside(p.createdAt, range.start, end) ||
      isInside(p.deliveredAt, range.start, end)
    )),
    orders: data.orders.filter((o) => !o.isDeleted && isInside(o.createdAt, range.start, end)),
    expenses: data.expenses.filter((e) => isInside(e.date || e.createdAt, range.start, end))
  };

  const totals = totalsOf(days);
  const prevTotals = compare ? totalsOf(prevDaily) : null;

  const deliveredInRange = data.tickets.filter((t) =>
    t.status === "Delivered" && isInside(t.deliveredAt || t.updatedAt, range.start, end)
  );
  const avgTurnaround = deliveredInRange.length
    ? sum(deliveredInRange, (t) => Math.max(0, (new Date(t.deliveredAt || t.updatedAt) - new Date(t.createdAt)) / 86400000)) / deliveredInRange.length
    : 0;

  const receivables = sum(
    data.sales.filter((s) => !s.isDeleted && s.status !== "Void" && Number(s.balance) > 0),
    (s) => Number(s.balance) || 0
  );
  const payables = sum(data.suppliers, (s) => Number(s.payableBalance) || 0);

  const sparkOf = (field, points = 14) => days.slice(-points).map((d) => Number(d[field]) || 0);

  const kpi = [
    kpiItem("profit", "Net P&L", totals.profit, prevTotals?.profit,
      sparkOf("profit"), "currency", { hint: "Revenue − cost of goods − expenses" }),
    kpiItem("revenue", "Revenue", totals.revenue, prevTotals?.revenue,
      sparkOf("revenue"), "currency", { hint: "Sales + delivered service revenue" }),
    kpiItem("expenses", "Expenses", totals.expenses, prevTotals?.expenses,
      sparkOf("expenses"), "currency", { invert: true, hint: "Rent, salary, transport, misc" }),
    kpiItem("sales", "Invoices", totals.salesCount, prevTotals?.salesCount,
      sparkOf("salesCount"), "number"),
    kpiItem("services", "Services Delivered", totals.servicesDelivered,
      prevTotals?.servicesDelivered, sparkOf("servicesDelivered"), "number"),
    kpiItem("turnaround", "Avg Turnaround", avgTurnaround, null,
      sparkOf("servicesDelivered"), "days", { invert: true, hint: "Average days from received to delivered" }),
    kpiItem("receivables", "Receivables", receivables, null,
      sparkOf("cashIn"), "currency", { invert: true, hint: "Outstanding customer dues (all time)" })
  ];

  const context = {
    rangeKey: range.rangeKey,
    label: range.label,
    start: range.start,
    end: range.end,
    days: range.days,
    daily: days,
    prevDaily,
    dailyStats: daysAll,
    prevStart,
    prevEnd,
    compare: !!compare,
    records,
    all: {
      products: data.products,
      customers: data.customers,
      suppliers: data.suppliers,
      sales: data.sales,
      tickets: data.tickets,
      parcels: data.parcels,
      orders: data.orders,
      expenses: data.expenses
    },
    totals,
    prevTotals,
    kpi,
    metrics: {
      avgTurnaround,
      receivables,
      payables,
      profitMargin: totals.revenue ? (totals.profit / totals.revenue) * 100 : 0,
      demo: !!getDemoData()
    },
    theme: getChartTheme(),
    demo: !!getDemoData()
  };

  if (contextCache.size >= MAX_CONTEXTS) {
    const oldest = contextCache.keys().next().value;
    contextCache.delete(oldest);
  }
  contextCache.set(cacheKey, context);

  return context;
}

/** Invalidate memoised data (demo load/remove, or a new sale). */
export function invalidateReportData() {
  mergedCache = { signature: null, data: null };
  daysCache = { signature: null, days: null };
  contextCache.clear();
  try {
    localStorage.removeItem(DAILY_STATS_KEY);
  } catch (err) {
    /* ignore */
  }
}

document.addEventListener("shopdesk:data-changed", invalidateReportData);

export { DEMO_META };
