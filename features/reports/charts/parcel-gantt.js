// 3b. Parcel dispatch timeline — booked → delivered (or today).
import { cssVar, startOfDay } from "./chart-utils.js";
import { buildGantt } from "./gantt-timeline.js";

export const meta = {
  id: "parcel-gantt",
  title: "Parcel dispatch timeline",
  sub: "Booked → delivered per LR number",
  info: "Each bar is one parcel from booking date to delivery (or today). ▲ marks the promised delivery date, red ● means it is running late. Filter by logistics partner to compare lanes.",
  group: "logistics",
  height: 300,
  wide: true
};

const STATUS_COLORS = {
  Booked: "--info",
  "In Transit": "--accent",
  "Out for Delivery": "--warning",
  Delivered: "--success",
  Failed: "--danger",
  RTO: "--danger"
};

function parcelColor(status) {
  return cssVar(STATUS_COLORS[status] || "--accent", "#8E2F3F");
}

export function render(card, ctx) {
  const now = startOfDay(new Date());
  const rangeEnd = startOfDay(ctx.end);
  const rangeStart = startOfDay(ctx.start);

  const parcels = ctx.records.parcels.filter((parcel) => {
    const booked = startOfDay(parcel.createdAt);
    const delivered = parcel.deliveredAt ? startOfDay(parcel.deliveredAt) : null;
    return booked <= rangeEnd && (!delivered || delivered >= rangeStart);
  });

  if (!parcels.length) {
    card.setEmpty("No parcels in this range", "Book a parcel or switch to a wider range.");
    return;
  }

  const partners = [...new Set(parcels.map((p) => p.partner).filter(Boolean))].sort();
  let partnerFilter = "";

  card.addFilters(`
    <select data-filter-partner aria-label="Filter by logistics partner">
      <option value="">All partners</option>
      ${partners.map((p) => `<option value="${p}">${p}</option>`).join("")}
    </select>
    <span class="range-bar__label" data-gantt-count></span>
  `, (filtersEl) => {
    filtersEl.querySelector("[data-filter-partner]").addEventListener("change", (event) => {
      partnerFilter = event.target.value;
      draw();
    });
  });

  function draw() {
    const filtered = parcels
      .filter((p) => !partnerFilter || p.partner === partnerFilter)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
      .slice(-40);

    const items = filtered.map((parcel) => {
      const start = startOfDay(parcel.createdAt);
      const end = parcel.deliveredAt ? startOfDay(parcel.deliveredAt) : now;
      const expected = parcel.expectedDate ? startOfDay(parcel.expectedDate) : null;
      const overdue = !!expected && !parcel.deliveredAt && expected < now;

      return {
        id: parcel.id,
        label: parcel.lrNo,
        sublabel: `${parcel.partner} · ${parcel.city}`,
        start,
        end,
        expected,
        overdue,
        status: parcel.status,
        color: parcelColor(parcel.status),
        tooltip: `${parcel.lrNo} · ${parcel.status}\n${parcel.partner} → ${parcel.city}\nBooked ${start.toLocaleDateString("en-IN")}`
      };
    });

    const countEl = card.el.querySelector("[data-gantt-count]");
    if (countEl) countEl.textContent = `${filtered.length} parcels`;

    const legend = [...new Set(filtered.map((p) => p.status))].map((status) => ({
      label: status,
      color: parcelColor(status)
    }));

    buildGantt(card, ctx, {
      items,
      legend,
      labelHeader: "LR · partner",
      emptyMessage: "No parcels match this filter",
      csv: {
        headers: ["LR no", "Partner", "City", "Status", "Booked", "Delivered / now", "Expected", "Freight"],
        rows: filtered.map((p) => [
          p.lrNo,
          p.partner,
          p.city,
          p.status,
          new Date(p.createdAt).toISOString().slice(0, 10),
          (p.deliveredAt ? new Date(p.deliveredAt) : new Date()).toISOString().slice(0, 10),
          p.expectedDate || "",
          p.freight
        ])
      }
    });

    card.setFooter([
      `${parcels.length} parcels overlap this range`,
      filtered.length < parcels.length ? `Showing latest ${filtered.length}` : "All shown",
      "Bars: booked → delivered · ▲ expected · ● late"
    ]);
  }

  draw();
}
