// 3a. Service tickets timeline — received → delivered (or today).
import { addDays, cssVar, startOfDay } from "./chart-utils.js";
import { buildGantt } from "./gantt-timeline.js";

export const meta = {
  id: "service-gantt",
  title: "Service tickets timeline",
  sub: "Received → delivered, coloured by status",
  info: "One bar per ticket from the day it was received to the day it was delivered (or today if still open). The ▲ marker is the expected delivery date, the red ● means overdue. Scroll sideways on mobile; the ticket column stays pinned.",
  group: "service",
  height: 320,
  wide: true
};

const STATUS_COLORS = {
  Received: "--info",
  Diagnosing: "--chart-neutral",
  "Estimate Sent": "--warning",
  "Waiting for Customer Approval": "--warning",
  Approved: "--info",
  "In Repair": "--accent",
  "Waiting for Parts": "--warning",
  Ready: "--success",
  Delivered: "--success",
  "Rejected/Returned Unrepaired": "--danger",
  Cancelled: "--chart-neutral"
};

function serviceColor(status) {
  return cssVar(STATUS_COLORS[status] || "--accent", "#8E2F3F");
}

export function render(card, ctx) {
  const now = startOfDay(new Date());
  const rangeEnd = startOfDay(ctx.end);
  const rangeStart = startOfDay(ctx.start);

  const tickets = ctx.records.tickets.filter((ticket) => {
    const created = startOfDay(ticket.createdAt);
    const delivered = ticket.deliveredAt ? startOfDay(ticket.deliveredAt) : null;
    return created <= rangeEnd && (!delivered || delivered >= rangeStart);
  });

  if (!tickets.length) {
    card.setEmpty("No service tickets overlap this range", "Widen the range or create a service ticket.");
    return;
  }

  const engineers = [...new Set(tickets.map((t) => t.engineer).filter(Boolean))].sort();
  const statuses = [...new Set(tickets.map((t) => t.status).filter(Boolean))];

  let engineerFilter = "";
  let statusFilter = "";

  card.addFilters(`
    <select data-filter-engineer aria-label="Filter by engineer">
      <option value="">All engineers</option>
      ${engineers.map((e) => `<option value="${e}">${e}</option>`).join("")}
    </select>
    <select data-filter-status aria-label="Filter by status">
      <option value="">All statuses</option>
      ${statuses.map((s) => `<option value="${s}">${s}</option>`).join("")}
    </select>
    <span class="range-bar__label" data-gantt-count></span>
  `, (filtersEl) => {
    const engineerSelect = filtersEl.querySelector("[data-filter-engineer]");
    const statusSelect = filtersEl.querySelector("[data-filter-status]");

    const redraw = () => {
      engineerFilter = engineerSelect.value;
      statusFilter = statusSelect.value;
      draw();
    };

    engineerSelect.addEventListener("change", redraw);
    statusSelect.addEventListener("change", redraw);
  });

  function draw() {
    const filtered = tickets
      .filter((t) => !engineerFilter || t.engineer === engineerFilter)
      .filter((t) => !statusFilter || t.status === statusFilter)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-40);

    const items = filtered.map((ticket) => {
      const start = startOfDay(ticket.createdAt);
      const end = ticket.deliveredAt ? startOfDay(ticket.deliveredAt) : now;
      const expected = startOfDay(ticket.expectedDate || addDays(start, 5));
      const overdue = !ticket.deliveredAt && expected < now;

      return {
        id: ticket.id,
        label: ticket.serviceNo,
        sublabel: `${ticket.customerName} · ${ticket.model}`,
        start,
        end,
        expected,
        overdue,
        status: ticket.status,
        color: serviceColor(ticket.status),
        tooltip: `${ticket.serviceNo} · ${ticket.status}\n${ticket.customerName} · ${ticket.model}\nReceived ${start.toLocaleDateString("en-IN")}`
      };
    });

    const countEl = card.el.querySelector("[data-gantt-count]");
    if (countEl) countEl.textContent = `${filtered.length} tickets`;

    const legend = Object.entries(STATUS_COLORS)
      .filter(([status]) => statuses.includes(status))
      .map(([status, token]) => ({ label: status, color: cssVar(token, "#8E2F3F") }));

    buildGantt(card, ctx, {
      items,
      legend,
      labelHeader: "Ticket · customer",
      emptyMessage: "No tickets match these filters",
      csv: {
        headers: ["Service no", "Customer", "Model", "Status", "Engineer", "Received", "Delivered / now"],
        rows: filtered.map((t) => [
          t.serviceNo,
          t.customerName,
          t.model,
          t.status,
          t.engineer || "",
          new Date(t.createdAt).toISOString().slice(0, 10),
          (t.deliveredAt ? new Date(t.deliveredAt) : new Date()).toISOString().slice(0, 10)
        ])
      }
    });

    card.setFooter([
      `${tickets.length} tickets overlap this range`,
      filtered.length < tickets.length ? `Showing latest ${filtered.length}` : "All shown",
      "Bars: received → delivered · ▲ expected · ● overdue"
    ]);
  }

  draw();
}
