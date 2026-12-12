-- 1. Активні товари дорожчі за 20, від найдорожчого.
SELECT ProductName, UnitPrice
FROM Products
WHERE Discontinued = 0
  AND UnitPrice > 20
ORDER BY UnitPrice DESC, ProductName ASC;

-- 2. Усі товари категорії Seafood, зокрема зняті з продажу.
SELECT p.ProductName, c.CategoryName
FROM Products AS p
JOIN Categories AS c ON c.CategoryID = p.CategoryID
WHERE c.CategoryName = 'Seafood'
ORDER BY p.ProductName;

-- 3. Активні товари із залишком на рівні порога або нижче.
SELECT p.ProductName, c.CategoryName, s.CompanyName, s.Country
FROM Products AS p
LEFT JOIN Categories AS c ON c.CategoryID = p.CategoryID
LEFT JOIN Suppliers AS s ON s.SupplierID = p.SupplierID
WHERE p.Discontinued = 0
  AND p.UnitsInStock <= p.ReorderLevel
ORDER BY p.ProductName;
