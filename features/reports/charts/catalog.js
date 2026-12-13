// Chart catalog — every analytics chart, grouped for the reports page.
import * as dailyPnl from "./daily-pnl.js";
import * as salesTrend from "./sales-trend.js";
import * as revenueExpenseProfit from "./revenue-expense-profit.js";
import * as paymentDonut from "./payment-donut.js";
import * as categoryStacked from "./category-stacked.js";
import * as salesHeatmap from "./sales-heatmap.js";
import * as serviceStatus from "./service-status.js";
import * as serviceGantt from "./service-gantt.js";
import * as turnaround from "./turnaround-histogram.js";
import * as engineerWorkload from "./engineer-workload.js";
import * as stockValue from "./stock-value-category.js";
import * as abcAnalysis from "./abc-analysis.js";
import * as parcelGantt from "./parcel-gantt.js";
import * as pendingOrdersGantt from "./pending-orders-gantt.js";
import * as receivablesAging from "./receivables-aging.js";
import * as waterfall from "./waterfall.js";
import { PARETO_CHARTS } from "./pareto-catalog.js";

export const CHART_SECTIONS = [
  {
    key: "financial",
    title: "Money & P&L",
    ownerOnly: true,
    charts: [dailyPnl, revenueExpenseProfit, waterfall, receivablesAging]
  },
  {
    key: "sales",
    title: "Sales",
    charts: [salesTrend, paymentDonut, categoryStacked, salesHeatmap]
  },
  {
    key: "service",
    title: "Service",
    charts: [serviceStatus, serviceGantt, turnaround, engineerWorkload]
  },
  {
    key: "inventory",
    title: "Inventory",
    charts: [stockValue, abcAnalysis]
  },
  {
    key: "logistics",
    title: "Logistics & orders",
    charts: [parcelGantt, pendingOrdersGantt]
  },
  {
    key: "pareto",
    title: "Rankings (Pareto)",
    charts: PARETO_CHARTS
  }
];

/** Flattened lookup so the dashboard can pick individual charts by id. */
export const CHART_BY_ID = CHART_SECTIONS.reduce((acc, section) => {
  section.charts.forEach((chart) => {
    acc[chart.meta.id] = { chart, section: section.key };
  });
  return acc;
}, {});

/** Which charts may this role see? */
export function chartsForRole(role) {
  const owner = role === "owner";
  return CHART_SECTIONS
    .map((section) => ({
      ...section,
      charts: section.charts.filter((chart) => owner || !chart.meta.ownerOnly)
    }))
    .filter((section) => section.charts.length);
}
