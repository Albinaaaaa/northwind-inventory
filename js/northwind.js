import { Product } from './product.js';

const service = 'https://services.odata.org/V4/Northwind/Northwind.svc/';

async function readCollection(name, fields) {
  let url = new URL(name, service);
  url.searchParams.set('$select', fields);
  const records = [];

  while (url) {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`Northwind: ${name} (HTTP ${response.status})`);
    }

    const page = await response.json();
    records.push(...page.value);
    const next = page['@odata.nextLink'];
    url = next ? new URL(next, response.url) : null;
    // Навчальний сервіс іноді повертає абсолютні посилання з HTTP.
    if (url && url.hostname === 'services.odata.org') url.protocol = 'https:';
  }
  return records;
}

export async function loadCatalog() {
  const [records, categories, suppliers] = await Promise.all([
    readCollection('Products', 'ProductName,CategoryID,SupplierID,UnitPrice,UnitsInStock,ReorderLevel,Discontinued'),
    readCollection('Categories', 'CategoryID,CategoryName'),
    readCollection('Suppliers', 'SupplierID,CompanyName'),
  ]);

  const categoryNames = new Map(categories.map(c => [c.CategoryID, c.CategoryName]));
  const supplierNames = new Map(suppliers.map(s => [s.SupplierID, s.CompanyName]));
  const products = records.map(record => new Product(
    record,
    categoryNames.get(record.CategoryID) ?? 'Uncategorized',
    supplierNames.get(record.SupplierID) ?? 'Unknown supplier',
  ));

  return { products, categories };
}
