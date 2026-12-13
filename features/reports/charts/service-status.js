// 4d. Service pipeline doughnut — open work by status.
import { cssVar } from "./chart-utils.js";
import { renderDonut } from "./donut.js";

export const meta = {
  id: "service-status",
  title: "Service pipeline",
  sub: "Tickets by current status",
  info: "Where every ticket sits right now: on the bench, waiting for parts, ready for pickup or delivered. A growing 'Waiting for Parts' slice usually means supplier delays.",
  group: "service",
  height: 280
};

const STATUS_TOKENS = {
  Received: "--info",
  Diagnosing: "--chart-neutral",
  "Estimate Sent": "--warning",
  "Waiting for Customer Approval": "--warning",
  Approved: "--info",
  "In Repair": "--accent",
  "Waiting for Parts": "--warning",
  Ready: "--success",
  Delivered: "--chart-profit",
  "Rejected/Returned Unrepaired": "--chart-loss",
  Cancelled: "--chart-neutral"
};

export function render(card, ctx) {
  const map = new Map();
  ctx.records.tickets.forEach((ticket) => {
    const status = ticket.status || "Received";
    map.set(status, (map.get(status) || 0) + 1);
  });

  const segments = [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      color: cssVar(STATUS_TOKENS[label] || "--accent", "#8E2F3F")
    }));

  renderDonut(card, ctx, {
    segments,
    centerTitle: "Tickets",
    unit: "count",
    emptyMessage: "No service tickets in this range"
  });
}
