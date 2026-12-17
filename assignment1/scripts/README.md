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

## Limitations
* Because the JSON dataset was hand-authored carefully and passed all 7 checks on initial inspection, no records needed modification (40 before → 40 after).
