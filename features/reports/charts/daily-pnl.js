// 1. Daily P&L — trading-style bars, cumulative P&L line and
// candlestick view (open/close cash) with a summary strip.
import {
  baseChartOptions,
  dayKey,
  formatCompactCurrency,
  formatPercent,
  legendHtml,
  withAlpha
} from "./chart-utils.js";
import { candlePlugin, horizontalLinePlugin } from "./reference-lines.js";

export const meta = {
  id: "daily-pnl",
  title: "Daily P&L",
  sub: "Profit & loss per day with running cash balance",
  info: "Green bars are profitable days, red bars are loss days. The line is cumulative P&L (right axis). The candle view treats each day/week as a trade: open = opening cash balance, close = closing balance, wick = intraday high/low of the running balance.",
  group: "financial",
  height: 330,
  wide: true,
  ownerOnly: true
};

function dayLabel(key) {
  const d = new Date(`${key}T00:00:00`);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

function weekStartKey(key) {
  const d = new Date(`${key}T00:00:00`);
  const shift = (d.getDay() + 6) % 7; // Monday start
  d.setDate(d.getDate() - shift);
  return dayKey(d);
}

function aggregateWeekly(days) {
  const weeks = new Map();

  days.forEach((day) => {
    const key = weekStartKey(day.key);
    if (!weeks.has(key)) {
      weeks.set(key, {
        key,
        label: dayLabel(key),
        open: day.open,
        close: day.close,
        high: day.high,
        low: day.low,
        profit: 0,
        revenue: 0,
        cogs: 0,
        expenses: 0,
        cashIn: 0,
        cashOut: 0
      });
    }
    const week = weeks.get(key);
    week.close = day.close;
    week.high = Math.max(week.high, day.high);
    week.low = Math.min(week.low, day.low);
    week.profit += day.profit;
    week.revenue += day.revenue;
    week.cogs += day.cogs;
    week.expenses += day.expenses;
    week.cashIn += day.cashIn;
    week.cashOut += day.cashOut;
  });

  return [...weeks.values()];
}

function buildSummary(days) {
  const active = days.filter((d) => d.revenue || d.expenses || d.salesCount);
  const profits = days.map((d) => d.profit);
  const net = profits.reduce((a, b) => a + b, 0);
  const best = active.reduce((acc, d) => (d.profit > (acc?.profit ?? -Infinity) ? d : acc), null);
  const worst = active.reduce((acc, d) => (d.profit < (acc?.profit ?? Infinity) ? d : acc), null);
  const wins = active.filter((d) => d.profit > 0).length;
  const winRate = active.length ? (wins / active.length) * 100 : 0;
  const avg = active.length ? net / active.length : 0;

  let cumulative = 0;
  let peak = 0;
  let maxDrawdown = 0;
  let drawdownPct = 0;
  days.forEach((d) => {
    cumulative += d.profit;
    peak = Math.max(peak, cumulative);
    const dd = peak - cumulative;
    if (dd > maxDrawdown) {
      maxDrawdown = dd;
      drawdownPct = peak ? (dd / peak) * 100 : 0;
    }
  });

  return { net, best, worst, winRate, avg, maxDrawdown, drawdownPct, activeDays: active.length };
}

function summaryHtml(summary) {
  const tone = (value) => (value >= 0 ? "text-up" : "text-down");
  const bestLabel = summary.best ? `${formatCompactCurrency(summary.best.profit)} · ${dayLabel(summary.best.key)}` : "—";
  const worstLabel = summary.worst ? `${formatCompactCurrency(summary.worst.profit)} · ${dayLabel(summary.worst.key)}` : "—";

  const stats = [
    ["Net P&L", `<span class="${tone(summary.net)}">${formatCompactCurrency(summary.net)}</span>`],
    ["Best day", `<span class="${tone(summary.best?.profit ?? 0)}">${bestLabel}</span>`],
    ["Worst day", `<span class="${tone(summary.worst?.profit ?? 0)}">${worstLabel}</span>`],
    ["Win days", `${summary.winRate.toFixed(0)}%`],
    ["Avg / day", `<span class="${tone(summary.avg)}">${formatCompactCurrency(summary.avg)}</span>`],
    ["Max drawdown", `<span class="text-down">${formatCompactCurrency(-summary.maxDrawdown)}</span>`]
  ];

  return `<div class="pnl-stats">${stats.map(([label, value]) => `
    <div class="pnl-stat">
      <div class="pnl-stat__label">${label}</div>
      <div class="pnl-stat__value">${value}</div>
    </div>
  `).join("")}</div>`;
}

export function render(card, ctx) {
  const daily = ctx.daily;
  const theme = ctx.theme;
  const hasActivity = daily.some((d) => d.revenue || d.expenses || d.salesCount);

  if (!hasActivity) {
    card.setEmpty("No P&L activity in this range", "Load demo data from Settings to see 60 days of trading activity.");
    return;
  }

  const availableDays = daily.length;
  let mode = "bars";
  let candleSpan = availableDays > 45 ? "week" : "day";

  const summary = buildSummary(daily);
  card.setExtra(summaryHtml(summary));

  card.addFilters(`
    <div class="chart-legend" style="margin-right:auto">
      <span><i style="background:${theme.profit}"></i>Profit day</span>
      <span><i style="background:${theme.loss}"></i>Loss day</span>
    </div>
    <button class="chip active" type="button" data-view="bars">Bars</button>
    <button class="chip" type="button" data-view="candles">Candles</button>
    <button class="chip" type="button" data-span="day" ${candleSpan === "day" ? "" : "hidden"}>Daily</button>
    <button class="chip" type="button" data-span="week" ${candleSpan === "week" ? "" : "hidden"}>Weekly</button>
  `, (filtersEl) => {
    const viewButtons = filtersEl.querySelectorAll("[data-view]");
    const spanButtons = filtersEl.querySelectorAll("[data-span]");

    const syncSpanVisibility = () => {
      spanButtons.forEach((btn) => { btn.hidden = mode !== "candles"; });
    };

    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.view;
        viewButtons.forEach((b) => b.classList.toggle("active", b === btn));
        syncSpanVisibility();
        draw();
      });
    });

    spanButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        candleSpan = btn.dataset.span;
        spanButtons.forEach((b) => b.classList.toggle("active", b === btn));
        draw();
      });
    });

    syncSpanVisibility();
  });

  function drawBars() {
    // Long ranges get weekly buckets so bars stay wide enough to tap.
    const useWeekly = daily.length > 60;
    const buckets = useWeekly ? aggregateWeekly(daily) : daily;
    const labels = buckets.map((b) => (useWeekly ? `w/c ${b.label || dayLabel(b.key)}` : dayLabel(b.key)));
    let cumulative = 0;
    const cumulativeData = buckets.map((d) => (cumulative += d.profit));
    const prevCumulative = ctx.compare && ctx.prevDaily.length
      ? (() => {
          const prevBuckets = ctx.prevDaily.length > 60 ? aggregateWeekly(ctx.prevDaily) : ctx.prevDaily;
          let prev = 0;
          return prevBuckets.map((d) => (prev += d.profit));
        })()
      : null;

    const options = baseChartOptions(theme, {
      interaction: { mode: "index", intersect: false },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: { display: true, position: "top", align: "end", labels: { color: theme.text, usePointStyle: true, boxWidth: 8, boxHeight: 8, padding: 10, font: { size: 10 } } },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => {
              if (context.dataset.yAxisID === "y1") {
                return `Cumulative: ${formatCompactCurrency(context.parsed.y)}`;
              }
              return `${useWeekly ? "Week" : "Day"} P&L: ${formatCompactCurrency(context.parsed.y)}`;
            },
            afterBody: (items) => {
              const bucket = buckets[items[0]?.dataIndex];
              if (!bucket) return [];
              return [
                `Revenue: ${formatCompactCurrency(bucket.revenue)}`,
                `Expenses: ${formatCompactCurrency(bucket.expenses + bucket.cogs)}`,
                `Closing cash: ${formatCompactCurrency(bucket.close)}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.text, maxRotation: 0, autoSkip: true, maxTicksLimit: 12, font: { size: 9.5 } }
        },
        y: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        },
        y1: {
          position: "right",
          grid: { display: false },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 5, font: { size: 9.5 } }
        }
      }
    });

    const datasets = [
      {
        type: "bar",
        label: useWeekly ? "Weekly P&L" : "Day P&L",
        data: buckets.map((d) => d.profit),
        backgroundColor: buckets.map((d) => (d.profit >= 0 ? withAlpha(theme.profit, 0.85) : withAlpha(theme.loss, 0.85))),
        hoverBackgroundColor: buckets.map((d) => (d.profit >= 0 ? theme.profit : theme.loss)),
        borderRadius: 4,
        borderSkipped: false,
        barPercentage: 0.78,
        categoryPercentage: 0.86,
        yAxisID: "y",
        order: 2
      },
      {
        type: "line",
        label: "Cumulative P&L",
        data: cumulativeData,
        borderColor: theme.palette[2],
        backgroundColor: withAlpha(theme.palette[2], 0.16),
        borderWidth: 2,
        tension: 0.32,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: false,
        yAxisID: "y1",
        order: 1
      }
    ];

    if (prevCumulative) {
      const padded = new Array(Math.max(0, buckets.length - prevCumulative.length)).fill(null).concat(prevCumulative);
      datasets.push({
        type: "line",
        label: "Previous period",
        data: padded,
        borderColor: withAlpha(theme.palette[1], 0.9),
        borderDash: [4, 4],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
        yAxisID: "y1",
        order: 0
      });
    }

    card.createChart({
      type: "bar",
      data: { labels, datasets },
      options,
      plugins: [horizontalLinePlugin({ value: 0, color: withAlpha(theme.text, 0.45), label: "0" })]
    }, {
      headers: ["Period", "Revenue", "COGS", "Expenses", "Profit", "Closing cash"],
      rows: buckets.map((d) => [d.key, d.revenue, d.cogs || 0, d.expenses, d.profit, d.close])
    });

    card.setFooter([
      `Range ${ctx.label}`,
      `${summary.activeDays} active days`,
      useWeekly ? `${buckets.length} weeks · weekly buckets` : `${buckets.length} days`,
      `Max drawdown ${formatPercent(-summary.drawdownPct)} of peak`
    ]);
  }

  function drawCandles() {
    const source = candleSpan === "week" ? aggregateWeekly(daily) : daily;
    if (!source.length) {
      card.setEmpty();
      return;
    }

    const labels = source.map((c) => (candleSpan === "week" ? `w/c ${dayLabel(c.key)}` : dayLabel(c.key)));
    const opens = source.map((c) => c.open);
    const closes = source.map((c) => c.close);
    const highs = source.map((c) => c.high);
    const lows = source.map((c) => c.low);

    const options = baseChartOptions(theme, {
      interaction: { mode: "index", intersect: false },
      plugins: {
        ...baseChartOptions(theme).plugins,
        legend: { display: false },
        tooltip: {
          ...baseChartOptions(theme).plugins.tooltip,
          callbacks: {
            label: (context) => {
              const i = context.dataIndex;
              return [
                `Open: ${formatCompactCurrency(opens[i])}`,
                `High: ${formatCompactCurrency(highs[i])}`,
                `Low: ${formatCompactCurrency(lows[i])}`,
                `Close: ${formatCompactCurrency(closes[i])}`,
                `P&L: ${formatCompactCurrency(closes[i] - opens[i])}`
              ];
            }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: theme.text, maxRotation: 0, autoSkip: true, maxTicksLimit: 12, font: { size: 9.5 } }
        },
        y: {
          grid: { color: theme.grid },
          ticks: { color: theme.text, callback: (v) => formatCompactCurrency(v), maxTicksLimit: 6, font: { size: 9.5 } }
        }
      }
    });

    card.createChart({
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Cash balance",
          data: closes,
          borderWidth: 0,
          pointRadius: 0,
          pointHoverRadius: 0,
          fill: false
        }]
      },
      options,
      plugins: [
        candlePlugin({ open: opens, high: highs, low: lows, close: closes, upColor: theme.profit, downColor: theme.loss }),
        horizontalLinePlugin({ value: 0, color: withAlpha(theme.text, 0.3) })
      ]
    }, {
      headers: ["Period", "Open cash", "High", "Low", "Close cash", "P&L"],
      rows: source.map((c) => [c.key, c.open, c.high, c.low, c.close, c.close - c.open])
    });

    card.setExtra(summaryHtml(summary) + legendHtml([
      { label: "Closing balance up", color: theme.profit },
      { label: "Closing balance down", color: theme.loss }
    ]));

    card.setFooter([
      `${candleSpan === "week" ? "Weekly" : "Daily"} candles`,
      `Open = opening cash · Close = closing cash`,
      `${source.length} candles`
    ]);
  }

  function draw() {
    if (mode === "candles") drawCandles();
    else drawBars();
  }

  draw();
}
