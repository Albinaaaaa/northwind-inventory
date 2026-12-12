import { loadCatalog } from './northwind.js';

const byId = id => document.getElementById(id);
const search = byId('search');
const category = byId('category');
const sort = byId('sort');
const rows = byId('rows');
const notice = byId('notice');
const retry = byId('retry');
const headers = [...document.querySelectorAll('thead th')].map(th => th.textContent);
const money = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const collator = new Intl.Collator('en-US', { sensitivity: 'base' });
const byName = (a, b) => collator.compare(a.name, b.name);
const sorts = {
  name: byName,
  priceAsc: (a, b) => a.unitPrice - b.unitPrice,
  priceDesc: (a, b) => b.unitPrice - a.unitPrice,
  stockAsc: (a, b) => a.stock - b.stock,
  stockDesc: (a, b) => b.stock - a.stock,
};
let products = [];

function productRow(product, reorder) {
  const row = document.createElement('tr');
  row.classList.toggle('low-stock', reorder);
  let status = 'Active';
  if (product.discontinued) status = 'Discontinued';
  if (reorder) status = 'Reorder needed';

  const values = [
    product.name, product.categoryName, product.supplierName,
    money.format(product.unitPrice), product.stock, status,
  ];
  values.forEach((value, index) => {
    const cell = row.insertCell();
    cell.dataset.label = headers[index];
    cell.textContent = value;
  });
  return row;
}

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = products.filter(product =>
    (!category.value || product.categoryId === Number(category.value))
    && product.name.toLowerCase().includes(query)
  );
  visible.sort((a, b) => sorts[sort.value](a, b) || byName(a, b));

  const reorderCount = visible.filter(product => product.needsReorder()).length;
  const totalValue = visible.reduce((sum, product) => sum + product.stockValue, 0);

  const tableRows = visible.map(product =>
    productRow(product, product.needsReorder())
  );

  rows.replaceChildren(...tableRows);
  byId('count').textContent = visible.length;
  byId('reorders').textContent = reorderCount;
  byId('value').textContent = money.format(totalValue);
  byId('empty').hidden = visible.length > 0;
}

async function start() {
  retry.hidden = true;
  notice.hidden = false;
  notice.textContent = 'Loading catalog…';
  try {
    const catalog = await loadCatalog();
    products = catalog.products;
    catalog.categories.sort((a, b) => collator.compare(a.CategoryName, b.CategoryName));
    for (const item of catalog.categories) {
      category.add(new Option(item.CategoryName, item.CategoryID));
    }
    render();
    notice.hidden = true;
    byId('catalog').hidden = false;
  } catch (error) {
    console.error(error);
    notice.textContent = 'Could not load the Northwind catalog. Check your connection and try again.';
    retry.hidden = false;
  }
}

search.addEventListener('input', render);
category.addEventListener('change', render);
sort.addEventListener('change', render);
retry.addEventListener('click', start);
start();
