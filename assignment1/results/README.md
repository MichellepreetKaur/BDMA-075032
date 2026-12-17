# `queries/query_result/` — Task 5 Analytical Queries

## Purpose
Contained the runnable filter, projection, sort, and aggregation queries executed to answer the 6 business questions for **UrbanShelf Retail** (along with optional relationship-aware `$lookup` queries). Executed **after** all checks in `queries/cleaning/` passed.

## Problems, Queries & Execution Order

| Order | Query / Problem | Collection | Filter / Logic Applied | Count Returned |
| --- | --- | --- | --- | --- |
| 1 | **Q1:** Open / undelivered orders | `orders` | `status` in `["Shipped", "Processing"]`, sorted `order_date: 1` | 3 docs (₹8,845 total) |
| 2 | **Q2:** Active low-stock items | `products` | `is_active: true`, `stock_qty < 15`, sorted `stock_qty: 1` | 2 docs (`P202`, `P206`) |
| 3 | **Q3:** High capital in stock | `products` | `$expr`: `stock_qty × cost_price >= 25000`, sorted `cost_price: -1` | 4 docs (₹1,47,830 total) |
| 4 | **Q4:** Active low-margin items | `products` | `is_active: true`, `(unit_price − cost_price) / unit_price < 0.4`, sorted `unit_price: -1` | 3 docs (`VoltEdge` ×2, `PureHarvest` ×1) |
| 5 | **Q5:** High discounts / shipping clash | `orders` | `coupon_code != null` AND (`shipping_fee > 0` OR `discount_amount >= 300`), sorted `discount_amount: -1` | 3 docs (`ORD-1007`, `ORD-1005`, `ORD-1002`) |
| 6 | **Q6:** Active low-rated items | `products` | `is_active: true`, `rating < 4`, sorted `rating: 1` | 1 doc in screenshot (`Raw Forest Honey 500g`) |

*(Optional relationship checks included joining open orders → `customers` via `$lookup`, finding `C110` with 0 orders, and unwinding/joining `ORD-1001` items → live `products`.)*

## Queries Executed in `mongosh`
```javascript
// Q1: Open / undelivered orders
db.orders.find(
  { status: { $in: ["Shipped", "Processing"] } },
  { customer_id: 1, order_date: 1, status: 1, delivery_city: 1, total_amount: 1 }
).sort({ order_date: 1 });

// Q2: Active low-stock products (< 15 units)
db.products.find(
  { is_active: true, stock_qty: { $lt: 15 } },
  { sku: 1, name: 1, unit_price: 1, cost_price: 1, stock_qty: 1 }
).sort({ stock_qty: 1 });

// Q3: Active products with >= ₹25,000 tied up in stock
db.products.find(
  { is_active: true, $expr: { $gte: [{$multiply: ["$stock_qty", "$cost_price"] }, 25000] } },
  { _id: 0, name: 1, category: 1, stock_qty: 1, cost_price: 1 }
).sort({ cost_price: -1 });

// Q4: Active products with < 40% margin
db.products.find(
  { is_active: true, $expr: { $lt: [{$divide: [{ $subtract: ["$unit_price", "$cost_price"] }, "$unit_price"] }, 0.4] } },
  { _id: 0, name: 1, brand: 1, category: 1, unit_price: 1, cost_price: 1 }
).sort({ unit_price: -1 });

// Q5: Coupon orders with shipping clash or discount >= ₹300
db.orders.find(
  { coupon_code: { $ne: null },$or: [{ shipping_fee: { $gt: 0 } }, { discount_amount: {$gte: 300 } }] },
  { customer_id: 1, channel: 1, coupon_code: 1, "items.product_name": 1, subtotal: 1, discount_amount: 1, shipping_fee: 1, total_amount: 1 }
).sort({ discount_amount: -1 });

// Q6: Active products rated below 4.0
db.products.find(
  { is_active: true, rating: { $lt: 4 } },
  { _id: 0, name: 1, brand: 1, category: 1, rating: 1, stock_qty: 1, unit_price: 1 }
).sort({ rating: 1 });
```

# `results/` — Validation & Query Outputs

## Purpose
Stored the exported outputs, logs, and screenshots generated from the scripts in `queries/`.

## Subfolders
* **`cleaned/`** — Saved output logs, validation summaries, and before/after counts produced by `queries/cleaning/` (7 integrity checks; 40 docs intact, 0 errors).
* **`query/`** — Saved JSON, CSV, and screenshot outputs produced by `queries/query_result/` (Task 5 analytical queries Q1–Q6).

## Verification Done
Outputs saved here were checked against the source JSON files in `data/` and the documented counts recorded in `assignment1/README.md`.
