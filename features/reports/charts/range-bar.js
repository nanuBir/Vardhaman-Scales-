// Sticky range selector: 7D / 30D / 90D / 1Y / Custom + compare toggle.
import { debounce } from "./chart-utils.js";

function dateInputValue(date) {
  if (!date) return "";
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatRange(start, end) {
  const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return `${fmt(start)} → ${fmt(end)}`;
}

export function buildRangeBar({ state, onChange }) {
  const bar = document.createElement("div");
  bar.className = "range-bar";

  bar.innerHTML = `
    <div class="range-bar__chips" role="group" aria-label="Date range">
      ${["7d", "30d", "90d", "1y", "custom"].map((key) => `
        <button class="chip${state.rangeKey === key ? " active" : ""}" type="button" data-range="${key}">
          ${key === "custom" ? "Custom" : key.toUpperCase()}
        </button>
      `).join("")}
    </div>
    <div class="range-bar__custom" ${state.rangeKey === "custom" ? "" : "hidden"}>
      <input type="date" data-range-start value="${dateInputValue(state.customStart)}" aria-label="Start date">
      <span class="range-bar__label">to</span>
      <input type="date" data-range-end value="${dateInputValue(state.customEnd)}" aria-label="End date">
    </div>
    <span class="range-bar__spacer"></span>
    <span class="range-bar__label" data-range-label>${formatRange(state.start, state.end)}</span>
    <label class="range-bar__compare">
      <span class="switch" role="switch">
        <input type="checkbox" data-compare ${state.compare ? "checked" : ""}>
      </span>
      Compare previous
    </label>
  `;

  const customBox = bar.querySelector(".range-bar__custom");
  const label = bar.querySelector("[data-range-label]");
  const startInput = bar.querySelector("[data-range-start]");
  const endInput = bar.querySelector("[data-range-end]");

  const emit = debounce(() => {
    onChange({ ...state });
  }, 220);

  bar.querySelectorAll("[data-range]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.range;
      if (key === state.rangeKey) return;

      bar.querySelectorAll("[data-range]").forEach((b) => b.classList.toggle("active", b === btn));
      state.rangeKey = key;
      customBox.hidden = key !== "custom";

      if (key === "custom") {
        if (!state.customStart || !state.customEnd) {
          const end = new Date();
          const start = new Date();
          start.setDate(start.getDate() - 29);
          state.customStart = start;
          state.customEnd = end;
          startInput.value = dateInputValue(start);
          endInput.value = dateInputValue(end);
        }
        label.textContent = formatRange(state.customStart, state.customEnd);
      } else {
        label.textContent = "Loading…";
      }

      emit();
    });
  });

  const onCustomDate = () => {
    if (!startInput.value || !endInput.value) return;
    state.rangeKey = "custom";
    state.customStart = new Date(`${startInput.value}T00:00:00`);
    state.customEnd = new Date(`${endInput.value}T00:00:00`);
    label.textContent = formatRange(state.customStart, state.customEnd);
    emit();
  };

  startInput.addEventListener("change", onCustomDate);
  endInput.addEventListener("change", onCustomDate);

  bar.querySelector("[data-compare]").addEventListener("change", (event) => {
    state.compare = event.target.checked;
    emit();
  });

  return { el: bar, updateLabel: (start, end) => { label.textContent = formatRange(start, end); } };
}
