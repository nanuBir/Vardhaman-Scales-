// Role-based permissions matrix
const permissions = {
  owner: ["dashboard", "service", "inventory", "sales", "parcels", "customers", "suppliers", "returns", "pending-orders", "history", "reports", "employees", "settings", "engineer"],
  manager: ["dashboard", "service", "inventory", "sales", "parcels", "customers", "suppliers", "returns", "pending-orders", "history", "reports", "engineer"],
  staff: ["dashboard", "service", "inventory", "sales", "parcels", "customers", "suppliers", "returns", "pending-orders"],
  engineer: ["dashboard", "service", "engineer"]
};

export function checkPermission(role, moduleName) {
  const allowed = permissions[role] || [];
  return allowed.includes(moduleName);
}
