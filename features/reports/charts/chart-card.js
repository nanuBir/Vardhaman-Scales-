// Reusable analytics card: title, info tooltip, fullscreen,
// PNG/CSV export, skeleton and empty states.
import { applyChartDefaults } from "../../../core/chart-theme.js";
import { cssVar, downloadFile, escapeHtml, toCsv } from "./chart-utils.js";

const charts = new Set();
const DEFAULT_HEIGHT = 280;

function trackChart(chart) {
  charts.add(chart);
  return chart;
}

/** Destroy every live chart (used when the reports view unmounts). */
export function destroyAllCharts() {
  charts.forEach((chart) => {
    try {
      chart.destroy();
    } catch (err) {
      /* chart already gone */
    }
  });
  charts.clear();
}

// Remove charts whose canvas left the document (route change).
document.addEventListener("shopdesk:view-changed", () => {
  charts.forEach((chart) => {
    if (!chart.canvas || !chart.canvas.isConnected) {
      try {
        chart.destroy();
      } catch (err) {
        /* ignore */
      }
      charts.delete(chart);
    }
  });
});

export function createChartCard(meta) {
  const height = Number(meta.height) || DEFAULT_HEIGHT;
  const el = document.createElement("section");
  el.className = `chart-card${meta.wide ? " chart-card--wide" : ""}`;
  el.dataset.chart = meta.id;
  el.innerHTML = `
    <header class="chart-card__head">
      <div class="chart-card__titles">
        <h3 class="chart-card__title">
          ${escapeHtml(meta.title)}
          <span class="chart-info">
            <button class="chart-info__btn" type="button" aria-label="What this chart shows" aria-expanded="false">i</button>
            <div class="chart-info__tip" role="tooltip" hidden>${escapeHtml(meta.info || "")}</div>
          </span>
        </h3>
        ${meta.sub ? `<div class="chart-card__sub">${escapeHtml(meta.sub)}</div>` : ""}
      </div>
      <div class="chart-card__actions">
        <button class="chart-card__btn" type="button" data-act="png" title="Export PNG">PNG</button>
        <button class="chart-card__btn" type="button" data-act="csv" title="Export CSV">CSV</button>
        <button class="chart-card__btn" type="button" data-act="full" title="Fullscreen" aria-pressed="false">⛶</button>
      </div>
    </header>
    <div class="chart-card__filters" hidden></div>
    <div class="chart-card__body" style="height:${height}px">
      <div class="chart-skeleton" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="chart-empty" hidden>
        <div class="chart-empty__icon">◔</div>
        <strong>No data for this period</strong>
        <span>Try a wider range or load demo data from Settings.</span>
      </div>
      <div class="chart-card__canvas-wrap" hidden>
        <canvas></canvas>
      </div>
      <div class="chart-card__custom" hidden></div>
    </div>
    <div class="chart-card__extra" hidden></div>
    <footer class="chart-card__foot" hidden></footer>
  `;

  const body = el.querySelector(".chart-card__body");
  const filters = el.querySelector(".chart-card__filters");
  const canvasWrap = el.querySelector(".chart-card__canvas-wrap");
  const canvas = el.querySelector("canvas");
  const customEl = el.querySelector(".chart-card__custom");
  const extraEl = el.querySelector(".chart-card__extra");
  const footEl = el.querySelector(".chart-card__foot");
  const skeletonEl = el.querySelector(".chart-skeleton");
  const emptyEl = el.querySelector(".chart-empty");
  const pngBtn = el.querySelector('[data-act="png"]');
  const csvBtn = el.querySelector('[data-act="csv"]');
  const fullBtn = el.querySelector('[data-act="full"]');
  const cleanups = [];

  const setBodyHeight = (value) => {
    body.style.height = value;
  };

  const card = {
    el,
    chart: null,
    meta,
    csv: null,
    body,
    canvas,
    viewStart: null,
    viewEnd: null,

    setSkeleton() {
      skeletonEl.hidden = false;
      emptyEl.hidden = true;
      canvasWrap.hidden = true;
      customEl.hidden = true;
    },

    setEmpty(message = null, hint = null) {
      skeletonEl.hidden = true;
      canvasWrap.hidden = true;
      customEl.hidden = true;
      emptyEl.hidden = false;
      if (message) emptyEl.querySelector("strong").textContent = message;
      if (hint) emptyEl.querySelector("span").textContent = hint;
    },

    addFilters(html, binder) {
      filters.hidden = false;
      filters.innerHTML = html;
      if (binder) binder(filters);
      return filters;
    },

    createChart(config, csvData) {
      skeletonEl.hidden = true;
      emptyEl.hidden = true;
      customEl.hidden = true;
      canvasWrap.hidden = false;
      setBodyHeight(`${height}px`);

      if (card.chart) {
        charts.delete(card.chart);
        card.chart.destroy();
      }

      if (window.Chart) applyChartDefaults(window.Chart);

      // Tap / click to highlight the touched element and keep it highlighted.
      const baseOnClick = config.options?.onClick;
      config.options = {
        ...config.options,
        onClick: (event, elements, chart) => {
          if (baseOnClick) baseOnClick(event, elements, chart);
          if (!Array.isArray(elements) || !elements.length) {
            chart.setActiveElements([]);
            chart.update();
            return;
          }
          chart.setActiveElements(elements.map((e) => ({ datasetIndex: e.datasetIndex, index: e.index })));
          chart.update();
        }
      };

      card.chart = trackChart(new window.Chart(canvas.getContext("2d"), config));
      card.csv = csvData || null;
      csvBtn.disabled = !csvData;
      pngBtn.disabled = false;
      pngBtn.title = "Export chart as PNG";

      return card.chart;
    },

    /** For hand-written SVG/HTML charts (Gantt, heatmap). */
    setCustom(htmlData, binder, csvData) {
      skeletonEl.hidden = true;
      emptyEl.hidden = true;
      canvasWrap.hidden = true;
      customEl.hidden = false;
      customEl.innerHTML = htmlData;
      if (card.chart) {
        charts.delete(card.chart);
        card.chart.destroy();
        card.chart = null;
      }
      setBodyHeight("auto");
      card.csv = csvData || null;
      csvBtn.disabled = !csvData;
      pngBtn.disabled = !csvData;
      pngBtn.title = "Export this table as a PNG snapshot";
      if (binder) binder(customEl);
      return customEl;
    },

    setExtra(html) {
      extraEl.hidden = !html;
      extraEl.innerHTML = html || "";
    },

    setFooter(parts) {
      if (!parts || !parts.length) {
        footEl.hidden = true;
        footEl.innerHTML = "";
        return;
      }
      footEl.hidden = false;
      footEl.innerHTML = parts.map((p) => `<span>${escapeHtml(p)}</span>`).join("");
    },

    destroy() {
      if (card.chart) {
        charts.delete(card.chart);
        try {
          card.chart.destroy();
        } catch (err) {
          /* ignore */
        }
        card.chart = null;
      }
      cleanups.forEach((fn) => fn());
      cleanups.length = 0;
      el.remove();
    }
  };

  /* ---------------- info tooltip ---------------- */
  const info = el.querySelector(".chart-info");
  const infoBtn = el.querySelector(".chart-info__btn");
  const infoTip = el.querySelector(".chart-info__tip");

  const closeTip = () => {
    infoTip.hidden = true;
    infoBtn.setAttribute("aria-expanded", "false");
  };

  infoBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = infoTip.hidden;
    infoTip.hidden = !willOpen;
    infoBtn.setAttribute("aria-expanded", String(willOpen));
  });

  const onDocClick = (event) => {
    if (!info.contains(event.target)) closeTip();
  };
  document.addEventListener("click", onDocClick);
  cleanups.push(() => document.removeEventListener("click", onDocClick));

  /* ---------------- export actions ---------------- */
  const downloadCanvas = (out, filename) => {
    out.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
  };

  /* HTML charts have no canvas, so export a tidy table snapshot instead. */
  const exportTablePng = () => {
    const data = card.csv;
    if (!data || !data.rows.length) return;

    const rows = data.rows.slice(0, 18);
    const cols = data.headers.length;
    const width = Math.max(720, Math.min(1400, 150 + cols * 150));
    const rowH = 30;
    const headerH = 74;
    const height = headerH + (rows.length + 1) * rowH + 34;

    const out = document.createElement("canvas");
    out.width = width;
    out.height = height;
    const ctx = out.getContext("2d");

    const bg = cssVar("--bg-elevated", "#FFFFFF");
    const text = cssVar("--text", "#2A171B");
    const muted = cssVar("--text-muted", "#6E5A5E");
    const accent = cssVar("--accent", "#8E2F3F");
    const line = cssVar("--border", "rgba(0,0,0,0.12)");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = text;
    ctx.font = `700 19px ${font}`;
    ctx.fillText(meta.title || "Report", 26, 36);

    ctx.fillStyle = muted;
    ctx.font = `500 12px ${font}`;
    ctx.fillText(meta.sub || "ShopDesk export", 26, 56);

    const pad = 16;
    const colW = (width - pad * 2) / cols;
    let y = headerH;

    ctx.fillStyle = accent;
    ctx.fillRect(pad, y - 20, width - pad * 2, 28);

    ctx.font = `700 11px ${font}`;
    ctx.fillStyle = "#ffffff";
    data.headers.forEach((header, i) => {
      const label = String(header);
      const clipped = label.length > 20 ? `${label.slice(0, 19)}…` : label;
      ctx.fillText(clipped, pad + i * colW + 8, y - 2);
    });

    y += rowH;

    rows.forEach((row, r) => {
      if (r % 2 === 1) {
        ctx.fillStyle = "rgba(142, 47, 63, 0.06)";
        ctx.fillRect(pad, y - 20, width - pad * 2, rowH);
      }
      ctx.fillStyle = text;
      ctx.font = `500 11.5px ${font}`;
      row.slice(0, cols).forEach((cell, i) => {
        const value = String(cell ?? "");
        const clipped = value.length > 22 ? `${value.slice(0, 21)}…` : value;
        ctx.fillText(clipped, pad + i * colW + 8, y - 2);
      });
      ctx.strokeStyle = line;
      ctx.beginPath();
      ctx.moveTo(pad, y + 8);
      ctx.lineTo(width - pad, y + 8);
      ctx.stroke();
      y += rowH;
    });

    ctx.fillStyle = muted;
    ctx.font = `500 10.5px ${font}`;
    ctx.fillText(
      `ShopDesk · ${new Date().toLocaleString("en-IN")}${data.rows.length > rows.length ? ` · ${rows.length} of ${data.rows.length} rows` : ""}`,
      26,
      height - 12
    );

    downloadCanvas(out, `${meta.id || "chart"}-${new Date().toISOString().slice(0, 10)}.png`);
  };

  const exportPng = () => {
    const source = card.chart?.canvas || canvas;
    if (!card.chart || !source || !source.width || canvasWrap.hidden) {
      exportTablePng();
      return;
    }

    const out = document.createElement("canvas");
    out.width = source.width;
    out.height = source.height;
    const ctx = out.getContext("2d");
    ctx.fillStyle = cssVar("--bg-elevated", "#FFFFFF");
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(source, 0, 0);

    downloadCanvas(out, `${meta.id || "chart"}-${new Date().toISOString().slice(0, 10)}.png`);
  };

  const exportCsv = () => {
    if (!card.csv) return;
    downloadFile(
      `${meta.id || "chart"}-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(card.csv.headers, card.csv.rows)
    );
  };

  pngBtn.addEventListener("click", exportPng);
  csvBtn.addEventListener("click", exportCsv);

  /* ---------------- fullscreen ---------------- */
  const toggleFull = () => {
    const isFull = el.classList.toggle("chart-card--full");
    fullBtn.setAttribute("aria-pressed", String(isFull));
    document.body.style.overflow = isFull ? "hidden" : "";
    setTimeout(() => {
      card.chart?.resize();
      window.dispatchEvent(new Event("resize"));
    }, 60);
  };

  fullBtn.addEventListener("click", toggleFull);

  const onKeydown = (event) => {
    if (event.key === "Escape" && el.classList.contains("chart-card--full")) {
      toggleFull();
    }
  };
  document.addEventListener("keydown", onKeydown);
  cleanups.push(() => document.removeEventListener("keydown", onKeydown));

  return card;
}
