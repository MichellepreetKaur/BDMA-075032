# `queries/` — MongoDB Cleaning & Analytical Scripts

## Purpose
Stored all runnable MongoDB queries and aggregation pipelines used in **Assignment 1 (UrbanShelf Retail)**.

## Subfolders & Execution Order Followed
1. **`cleaning/`** — Executed first. Ran the 7 data validation checks (duplicates, missing values, types, dates, spelling/category variants, invalid ranges/bill math, and broken cross-collection references). Outputs were saved to `results/cleaned/`.
2. **`query_result/`** — Executed second (after validation passed with 0 errors). Ran Task 5 analytical queries Q1–Q6 and optional `$lookup` relationship queries. Outputs were saved to `results/query/`.

# `queries/cleaning/` — Data Validation & Cleaning Queries

## Purpose
Contained the 7 validation checks executed on `customers`, `products`, and `orders` to confirm data integrity before analytical queries were run.

## Execution Order & Validation Checks Run
All checks were executed against the imported `urbanshelf_retail` database (or the active Compass database):

1. **Duplicate Records Check** (Aggregations)
   * `customers`: grouped by `$email` and matched `count > 1`. * `products`: grouped by `$sku` and matched `count > 1`.
   * `orders`: grouped by `{ customer_id, order_date, total_amount }` and matched `count > 1`.
2. **Missing Values Check** (Find filters)
   * Checked required fields for `null` or `""` in `customers` (`full_name`, `email`, `phone`, `loyalty_tier`, `city`, `joined_date`), `products` (`sku`, `name`, `category`, `unit_price`, `cost_price`, `stock_qty`), and `orders` (plus empty `items` array).
   * Checked the logical rule `coupon_code: null` with `discount_amount > 0` in `orders`.
3. **Inconsistent Data Types Check** (Compass *Schema → Analyze* + Find filters)
   * Verified numbers (`loyalty_points`, prices, `stock_qty`, `rating`, order totals), booleans (`marketing_opt_in`, `is_active`), and BSON `Date` fields (`joined_date`, `created_at`, `order_date`).
4. **Date Format & Range Check** (Find filters)
   * Checked that `customers.joined_date` was a native `Date` and `<= 2026-12-17`.
   * Checked that `orders.order_date` was a native `Date` and fell within `2026-09-01` to `2026-12-31`.
5. **Spelling & Category Variants Check** (Find filters)
   * Checked `loyalty_tier` values were in `["Bronze", "Silver", "Gold", "Platinum"]`.
   * Checked `category` values were in `["Electronics", "Apparel", "Home & Kitchen", "Groceries"]`.
   * Checked `orders` used allowed `status`/`channel`/`payment_method` values and had no `Online` + `Cash` orders.
6. **Invalid Ranges & Bill Math Check** (Find + Aggregations)
   * Checked `products` for `stock_qty >= 0`, `unit_price > cost_price > 0`, and `rating` in `1–5`.
   * Checked `orders` for `quantity >= 1`, `shipping_fee` in `[0, 99]`, `total_amount = subtotal − discount_amount + shipping_fee`, and unwound `$items` to confirm `line_total = quantity × unit_price`. 7. **Broken References Check** (Aggregations with `$lookup`)
   * Checked `orders.customer_id → customers._id` and flagged any empty lookup array (`size == 0`).
   * Unwound `orders.items`, checked `items.product_id → products._id`, and flagged any empty lookup array (`size == 0`).

## Results Verified
* Returned **0 errors** across all 7 checks.
* Duplicate checks confirmed 10 unique emails, 12 unique SKUs, and 18 unique order combinations.
* Line-item checks verified **28 embedded items** across **18 orders**.
* Corresponding outputs and logs were saved in `results/cleaned/`.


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

