// Tiny hand-written Chart.js plugins for reference lines and candles.
// Kept local on purpose so the app works offline with a single pinned
// Chart.js CDN dependency (no extra plugin downloads needed).

export function horizontalLinePlugin({ value = 0, color = "#888", width = 1, dash = [5, 4], label = "", axis = "y" } = {}) {
  return {
    id: `h-line-${axis}-${value}-${label || "ref"}`,
    afterDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      const scale = chart.scales[axis];
      if (!scale) return;
      if (value < scale.min || value > scale.max) return;

      const y = scale.getPixelForValue(value);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(chartArea.right, y);
      ctx.stroke();
      ctx.setLineDash([]);

      if (label) {
        ctx.font = "600 9px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillStyle = color;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(label, chartArea.right - 4, y - 3);
      }
      ctx.restore();
    }
  };
}

export function verticalLinePlugin({ index = 0, color = "#C2415A", width = 1, dash = [], label = "", axis = "x" } = {}) {
  return {
    id: `v-line-${index}-${label || "ref"}`,
    afterDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const scale = scales[axis];
      if (!scale) return;

      const x = scale.getPixelForValue(index);
      if (!Number.isFinite(x)) return;

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();
      ctx.setLineDash([]);

      if (label) {
        ctx.font = "700 8.5px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
        ctx.fillStyle = color;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(label, x + 4, chartArea.top + 2);
      }
      ctx.restore();
    }
  };
}

/**
 * Draws candlesticks using a hidden line dataset for scale alignment.
 * The dataset data is the closing value of each candle.
 */
export function candlePlugin({ open, high, low, close, upColor, downColor, wickWidth = 1.4 } = {}) {
  return {
    id: "candles",
    afterDatasetsDraw(chart) {
      const meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data?.length) return;

      const { ctx } = chart;
      const yScale = chart.scales.y;
      const xScale = chart.scales.x;
      if (!yScale || !xScale) return;

      const pixelWidth = meta.data.length > 1
        ? Math.abs(xScale.getPixelForValue(1) - xScale.getPixelForValue(0)) * 0.56
        : 12;
      const bodyWidth = Math.max(2.5, Math.min(18, pixelWidth));

      open.forEach((openValue, i) => {
        if (i >= meta.data.length) return;
        const closeValue = close[i];
        const isUp = closeValue >= openValue;
        const color = isUp ? upColor : downColor;
        const x = meta.data[i].x;

        const yOpen = yScale.getPixelForValue(openValue);
        const yClose = yScale.getPixelForValue(closeValue);
        const yHigh = yScale.getPixelForValue(high[i]);
        const yLow = yScale.getPixelForValue(low[i]);

        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = wickWidth;

        // Wick
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        // Body (min 2px tall so doji days stay visible)
        const top = Math.min(yOpen, yClose);
        const height = Math.max(2, Math.abs(yClose - yOpen));
        ctx.fillRect(x - bodyWidth / 2, top, bodyWidth, height);
        ctx.restore();
      });
    }
  };
}

/** Draws vertical connector lines between floating waterfall bars. */
export function waterfallConnectorPlugin({ pairs = [], color = "#8A7A7E" } = {}) {
  return {
    id: "waterfall-connectors",
    afterDatasetsDraw(chart) {
      const { ctx, scales } = chart;
      const meta = chart.getDatasetMeta(0);
      if (!meta?.data?.length || !scales.y) return;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);

      pairs.forEach(([fromIndex, toIndex, level]) => {
        const from = meta.data[fromIndex];
        const to = meta.data[toIndex];
        if (!from || !to) return;
        const y = scales.y.getPixelForValue(level);
        const half = Math.max(4, (to.x - from.x) / 2 - 2);

        ctx.beginPath();
        ctx.moveTo(from.x + half, y);
        ctx.lineTo(to.x - half, y);
        ctx.stroke();
      });

      ctx.restore();
    }
  };
}
