// 4c. Payment-mode doughnut (Cash / UPI / Card / Due).
import { cssVar } from "./chart-utils.js";
import { renderDonut } from "./donut.js";

export const meta = {
  id: "payment-modes",
  title: "Payment mix",
  sub: "How customers paid",
  info: "Share of invoice value by payment mode. A large 'Due' slice means credit is piling up — check the receivables aging chart next.",
  group: "sales",
  height: 280
};

const MODE_TOKENS = {
  Cash: "--chart-profit",
  UPI: "--accent",
  Card: "--chart-2",
  Due: "--chart-loss",
  Split: "--chart-neutral"
};

export function render(card, ctx) {
  const map = new Map();
  ctx.records.sales.forEach((sale) => {
    if (sale.status === "Void") return;
    const mode = sale.paymentMode || "Cash";
    map.set(mode, (map.get(mode) || 0) + (Number(sale.total) || 0));
  });

  const segments = [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      color: cssVar(MODE_TOKENS[label] || "--accent", "#8E2F3F")
    }));

  renderDonut(card, ctx, {
    segments,
    centerTitle: "Billed",
    emptyMessage: "No invoices in this range"
  });
}
