// Reports Core Utilities (Date ranges, comparison, export)
import { formatCurrency } from "../../core/utils.js";

export function getDateRange(filter) {
  const now = new Date();
  const start = new Date();
  const end = new Date();

  if (filter === "yesterday") {
    start.setDate(now.getDate() - 1);
    start.setHours(0,0,0,0);
    end.setDate(now.getDate() - 1);
    end.setHours(23,59,59,999);
  } else if (filter === "week") {
    start.setDate(now.getDate() - 7);
    start.setHours(0,0,0,0);
  } else if (filter === "month") {
    start.setMonth(now.getMonth(), 1);
    start.setHours(0,0,0,0);
  } else if (filter === "last_month") {
    start.setMonth(now.getMonth() - 1, 1);
    start.setHours(0,0,0,0);
    end.setMonth(now.getMonth(), 0);
    end.setHours(23,59,59,999);
  } else if (filter === "year") {
    start.setMonth(0, 1);
    start.setHours(0,0,0,0);
  } else {
    // Today default
    start.setHours(0,0,0,0);
  }
  return { start, end };
}
