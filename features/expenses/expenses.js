// Simple expense entries (rent, salary, transport, misc).
// Real expenses live here; demo expenses stay in core/demo-data.js.
import { generateId } from "../../core/utils.js";

let expenses = [];

export function getExpenses() {
  return expenses;
}

export function addExpense(entry) {
  const expense = {
    id: generateId(),
    category: entry.category || "Misc",
    note: entry.note || "",
    amount: Number(entry.amount) || 0,
    date: entry.date || new Date().toISOString(),
    createdBy: entry.createdBy || "Owner",
    isDemo: false
  };
  expenses.unshift(expense);
  return expense;
}

export function removeExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
}
