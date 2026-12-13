// 3c. Pending orders timeline — order date → expected date.
import { cssVar, startOfDay } from "./chart-utils.js";
import { buildGantt } from "./gantt-timeline.js";

export const meta = {
  id: "pending-orders-gantt",
  title: "Pending orders timeline",
  sub: "Order date → promised date",
  info: "Customer orders for out-of-stock items. The bar spans order date to expected date; ▲ marks the promise date and red ● means the promise is already broken.",
  group: "logistics",
  height: 280
};

const STATUS_COLORS = {
  Pending: "--warning",
  "Ordered from Supplier": "--info",
  Arrived: "--accent",
  Delivered: "--success",
  Cancelled: "--chart-neutral"
};

function orderColor(status) {
  return cssVar(STATUS_COLORS[status] || "--accent", "#8E2F3F");
}

export function render(card, ctx) {
  const now = startOfDay(new Date());
  const orders = ctx.records.orders.filter(
    (order) => order.status !== "Cancelled"
  );
  const openOrders = orders.filter((order) => order.status !== "Delivered");

  if (!orders.length) {
    card.setEmpty("No pending orders in this range", "Pending orders appear once customers order out-of-stock items.");
    return;
  }

  const items = (openOrders.length ? openOrders : orders)
    .slice()
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(0, 30)
    .map((order) => {
      const start = startOfDay(order.createdAt);
      const expected = startOfDay(order.expectedDate || order.createdAt);
      const overdue = order.status !== "Delivered" && order.status !== "Cancelled" && expected < now;

      return {
        id: order.id,
        label: order.customerName,
        sublabel: order.items,
        start,
        end: expected,
        expected,
        overdue,
        status: order.status,
        color: orderColor(order.status),
        tooltip: `${order.customerName} · ${order.status}\n${order.items} × ${order.qty}\nOrdered ${start.toLocaleDateString("en-IN")} · due ${expected.toLocaleDateString("en-IN")}`
      };
    });

  buildGantt(card, ctx, {
    items,
    labelHeader: "Customer · item",
    legend: [...new Set(items.map((i) => i.status))].map((status) => ({ label: status, color: orderColor(status) })),
    emptyMessage: "No pending orders in this range",
    csv: {
      headers: ["Customer", "Item", "Qty", "Status", "Ordered", "Expected", "Advance"],
      rows: orders.map((o) => [
        o.customerName,
        o.items,
        o.qty,
        o.status,
        new Date(o.createdAt).toISOString().slice(0, 10),
        o.expectedDate || "",
        o.advancePaid
      ])
    }
  });
}
