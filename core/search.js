// Global Search Engine & Indexing Helper
import { getTickets } from "../features/service/service.js";
import { getProducts } from "../features/inventory/products.js";
import { getCustomers } from "../features/customers/customers.js";
import { getSuppliersList } from "../features/suppliers/suppliers.js";
import { getSales } from "../features/sales/sales.js";
import { getParcels } from "../features/parcels/parcels.js";

export function generateSearchKeywords(...fields) {
  const words = new Set();
  fields.forEach(field => {
    if (!field) return;
    const str = String(field).toLowerCase();
    // Tokenize
    str.split(/[\s-_#]+/).forEach(token => {
      if (token.length > 1) {
        words.add(token);
        // Prefix sub-tokens
        for (let i = 2; i <= token.length; i++) {
          words.add(token.substring(0, i));
        }
      }
    });
  });
  return Array.from(words);
}

export function globalSearch(query, role) {
  if (!query || query.trim().length === 0) return {};
  const q = query.toLowerCase().trim();

  const results = {
    services: [],
    sales: [],
    products: [],
    customers: [],
    suppliers: [],
    parcels: []
  };

  // 1. Services (engineers only see assigned or open)
  if (role !== "engineer" || role === "engineer") {
    const tickets = getTickets();
    results.services = tickets.filter(t => 
      t.serviceNo.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q) ||
      t.mobile.includes(q) ||
      t.model.toLowerCase().includes(q) ||
      (t.trackingToken && t.trackingToken.toLowerCase().includes(q))
    );
  }

  // If engineer, restrict to assigned/open
  if (role === "engineer") {
    results.services = results.services.filter(t => t.status === "In Repair" || t.status === "Waiting for Parts" || t.status === "Diagnosing");
  }

  // Non-engineers can search sales, products, customers, suppliers, parcels
  if (role !== "engineer") {
    const products = getProducts();
    results.products = products.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.barcode.includes(q)
    );

    const customers = getCustomers();
    results.customers = customers.filter(c => 
      c.name.toLowerCase().includes(q) ||
      c.mobile.includes(q)
    );

    const suppliers = getSuppliersList();
    results.suppliers = suppliers.filter(s => 
      s.name.toLowerCase().includes(q) ||
      s.mobile.includes(q)
    );

    const sales = getSales();
    results.sales = sales.filter(s => 
      s.invoiceNo.toLowerCase().includes(q) ||
      s.customerName.toLowerCase().includes(q) ||
      s.mobile.includes(q)
    );

    const parcels = getParcels();
    results.parcels = parcels.filter(p => 
      p.lrNo.toLowerCase().includes(q) ||
      p.customerName.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q)
    );
  }

  return results;
}
