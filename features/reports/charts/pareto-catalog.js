// Pareto chart catalog — five ranked views reusing the same renderer.
import { renderPareto } from "./pareto.js";

function groupSum(rows, keyFn, valueFn) {
  const map = new Map();
  rows.forEach((row) => {
    const key = keyFn(row);
    if (!key) return;
    map.set(key, (map.get(key) || 0) + valueFn(row));
  });
  return [...map.entries()].map(([label, value]) => ({ label, value }));
}

function productCostLookup(ctx) {
  return new Map(ctx.all.products.map((p) => [p.id, Number(p.purchasePrice) || 0]));
}

const PRODUCTS_BY_REVENUE = {
  meta: {
    id: "pareto-products-revenue",
    title: "Top products by revenue",
    sub: "Pareto · 80/20 view of sales",
    info: "Products sorted by revenue for the selected range. The rose line is cumulative share — where it crosses 80% is your vital few products worth protecting with stock and pricing attention.",
    group: "sales",
    height: 300
  },
  render(card, ctx) {
    const rows = groupSum(
      ctx.records.sales.flatMap((sale) =>
        (sale.items || []).map((item) => ({ ...item, sale }))
      ),
      (item) => item.name,
      (item) => (Number(item.price) || 0) * (Number(item.qty) || 0)
    );
    renderPareto(card, ctx, {
      valueLabel: "Revenue",
      rows,
      emptyMessage: "No product sales in this range"
    });
  }
};

const CUSTOMERS_BY_SALES = {
  meta: {
    id: "pareto-customers",
    title: "Top customers by sales",
    sub: "Pareto · who drives revenue",
    info: "Customers ranked by total billed value (invoices + service) in the selected range. Use it to spot accounts that deserve priority service and credit terms.",
    group: "sales",
    height: 300
  },
  render(card, ctx) {
    const salesRows = groupSum(
      ctx.records.sales,
      (sale) => sale.customerName,
      (sale) => Number(sale.total) || 0
    );
    const serviceRows = groupSum(
      ctx.records.tickets.filter((t) => t.status === "Delivered"),
      (ticket) => ticket.customerName,
      (ticket) => Number(ticket.estimateAmount) || 0
    );
    const merged = groupSum(
      [...salesRows, ...serviceRows],
      (row) => row.label,
      (row) => row.value
    );
    renderPareto(card, ctx, {
      valueLabel: "Business",
      rows: merged,
      emptyMessage: "No customer activity in this range"
    });
  }
};

const SERVICE_MODELS = {
  meta: {
    id: "pareto-service-models",
    title: "Top service models",
    sub: "Pareto · repair volume by device",
    info: "How often each scale model shows up in the workshop. High-volume models are worth keeping spare parts (load cells, displays, pans) in stock.",
    group: "service",
    height: 300
  },
  render(card, ctx) {
    const rows = groupSum(
      ctx.records.tickets,
      (ticket) => ticket.model,
      () => 1
    );
    renderPareto(card, ctx, {
      valueLabel: "Tickets",
      format: "number",
      rows,
      emptyMessage: "No service tickets in this range"
    });
  }
};

const SERVICE_PROBLEMS = {
  meta: {
    id: "pareto-service-problems",
    title: "Top service problems",
    sub: "Pareto · most common faults",
    info: "The faults that come back most often. If one problem dominates, it is usually worth a training fix, a supplier conversation or a preventive check at sale time.",
    group: "service",
    height: 300
  },
  render(card, ctx) {
    const rows = groupSum(
      ctx.records.tickets,
      (ticket) => ticket.problem,
      () => 1
    );
    renderPareto(card, ctx, {
      valueLabel: "Tickets",
      format: "number",
      rows,
      emptyMessage: "No service tickets in this range"
    });
  }
};

const PRODUCTS_BY_PROFIT = {
  meta: {
    id: "pareto-products-profit",
    title: "Top products by profit",
    sub: "Pareto · margin makers",
    info: "Gross profit (selling price − purchase price) per product for the selected range. Owner-only because it exposes cost prices.",
    group: "inventory",
    height: 300,
    ownerOnly: true
  },
  render(card, ctx) {
    const costs = productCostLookup(ctx);
    const rows = groupSum(
      ctx.records.sales.flatMap((sale) => (sale.items || []).map((item) => ({ ...item, sale }))),
      (item) => item.name,
      (item) => {
        const cost = costs.get(item.productId) ?? (Number(item.price) || 0) * 0.72;
        return ((Number(item.price) || 0) - cost) * (Number(item.qty) || 0);
      }
    );
    renderPareto(card, ctx, {
      valueLabel: "Gross profit",
      rows,
      emptyMessage: "No product sales to rank"
    });
  }
};

const PARCEL_DELAYS = {
  meta: {
    id: "pareto-parcel-delays",
    title: "Parcel delays by partner",
    sub: "Pareto · late deliveries",
    info: "Number of late parcels per logistics partner (delivered after the expected date, or still undelivered past it). A high bar means renegotiate SLAs or switch partners for that lane.",
    group: "logistics",
    height: 300
  },
  render(card, ctx) {
    const now = new Date();
    const late = ctx.records.parcels.filter((parcel) => {
      if (!parcel.expectedDate) return false;
      const expected = new Date(`${parcel.expectedDate}T23:59:59`);
      const done = parcel.deliveredAt ? new Date(parcel.deliveredAt) : now;
      return done > expected;
    });

    const rows = groupSum(late, (parcel) => parcel.partner, () => 1);
    renderPareto(card, ctx, {
      valueLabel: "Late parcels",
      format: "number",
      rows,
      emptyMessage: "No late parcels 🎉",
      topN: 6
    });

    if (rows.length) {
      const totalLate = rows.reduce((a, b) => a + b.value, 0);
      const worst = rows.sort((a, b) => b.value - a.value)[0];
      card.setFooter([
        `${totalLate} late parcels`,
        `Worst: ${worst.label} (${worst.value})`,
        `Checked ${ctx.records.parcels.length} parcels`
      ]);
    }
  }
};

export const PARETO_CHARTS = [
  PRODUCTS_BY_REVENUE,
  CUSTOMERS_BY_SALES,
  SERVICE_MODELS,
  SERVICE_PROBLEMS,
  PRODUCTS_BY_PROFIT,
  PARCEL_DELAYS
];
