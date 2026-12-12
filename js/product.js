export class Product {
  constructor(record, categoryName, supplierName) {
    this.name = record.ProductName;
    this.categoryId = record.CategoryID;
    this.categoryName = categoryName;
    this.supplierName = supplierName;
    this.unitPrice = Number(record.UnitPrice);
    this.stock = record.UnitsInStock;
    this.reorderLevel = record.ReorderLevel;
    this.discontinued = record.Discontinued;
  }

  needsReorder() {
    return !this.discontinued && this.stock <= this.reorderLevel;
  }

  get stockValue() {
    return this.unitPrice * this.stock;
  }
}
