# Assignment 1: MongoDB Basics & Data Preparation — UrbanShelf Retail

**Student:** Michellepreet Kaur  
**Roll Number:** 075032  
**Domain:** Retail (`UrbanShelf Retail`, omnichannel, INR)  
**Total Documents:** 40 (`customers`: 10, `products`: 12, `orders`: 18 / 28 line items)  
**Reference Date for Analysis:** December 17, 2026

## 1. Problems Addressed

1. **Q1 — Open / Undelivered Orders:** Identify orders still in `Processing` or `Shipped`, calculate total value at risk, and measure days open as of December 17, 2026.
2. **Q2 — Low-Stock Active Products:** Find active products with fewer than 15 units left and prioritize reorders by per-unit profit.
3. **Q3 — Capital Tied Up in Stock:** Identify products holding ₹25,000 or more in inventory cost (`stock_qty × cost_price`).
4. **Q4 — Low-Margin Active Products:** Detect active items with gross margin under 40% (`(unit_price - cost_price) / unit_price < 0.40`).
5. **Q5 — High Discounts & Shipping-Fee Clashes:** Flag coupon orders with discounts ≥ ₹300 or where shipping fees offset promo savings.
6. **Q6 — Low-Rated Active Products:** Identify active products rated below 4.0 stars for quality/supplier review.

## 2. Data Source, Document Design & Preparation

* **Source:** 100% synthetic academic dataset authored manually as JSON and imported via **MongoDB Compass**. No real individuals, phone numbers, or store sales appear; every record carries `"data_source": "synthetic"`.
* **Collection Grain:**
  * `customers` (10 docs, `C101`–`C110`): one customer account with embedded `address` (1:1).
  * `products` (12 docs, `P201`–`P212`): one product with pricing, stock, rating, `tags`, and category-specific `specs`.
  * `orders` (18 docs, `ORD-1001`–`ORD-1018`): one customer invoice with embedded line-item snapshots (`items[]`).
* **Relationships (Hybrid Model):**
  * Embedded: `customers.address`, `products.specs`, `products.tags`, `orders.items[]` (snapshot preserves historical invoice prices).
  * Referenced: `orders.customer_id → customers._id` (1:N); `orders.items[].product_id → products._id` (M:N via line items).
* **Generation Rules:**
  * Emails end with `@example.com`; phones use `+91-90000-001XX`.
  * 4 categories (`Electronics`, `Apparel`, `Home & Kitchen`, `Groceries`), 3 products each, `unit_price > cost_price`.
  * `line_total = quantity × unit_price`; `total_amount = subtotal − discount_amount + shipping_fee`.
  * Shipping: ₹99 for `Online` orders with subtotal < ₹1,500; ₹0 otherwise.
  * Coupons: `WELCOME100` (₹100 off ₹1,000+), `SAVE200` (₹200 off ₹2,500+), `FESTIVE10` (10% off, capped at ₹500), or `null` when unused.
  * Allowed enums: `loyalty_tier` (`Bronze`, `Silver`, `Gold`, `Platinum`); `channel` (`Online`, `In-Store`); `status` (`Delivered`, `Shipped`, `Processing`, `Cancelled`); `payment_method` (`UPI`, `Card`, `Cash` [In-Store only], `NetBanking`).
  * Dates stored as native BSON `Date` objects using Extended JSON `{"$date": "..."}` (`joined_date`: Mar 2024–Aug 2026; `created_at`: Sep 2024–Mar 2026; `order_date`: Sep–Dec 2026).
  * Intentional test cases: `C110` (0 orders), `P203` (discontinued, 0 stock, 0 orders), `P202` and `P206` (low stock < 15).

## 3. Setup & Import Commands

Replace `<MONGODB_URI>` with your connection string (keep real credentials out of Git; store them in `.env`).

```bash
# Option A: mongoimport (into dedicated database urbanshelf_retail)
mongoimport --uri "<MONGODB_URI>" --db urbanshelf_retail --collection customers --file data/customers.json --jsonArray
mongoimport --uri "<MONGODB_URI>" --db urbanshelf_retail --collection products  --file data/products.json  --jsonArray
mongoimport --uri "<MONGODB_URI>" --db urbanshelf_retail --collection orders    --file data/orders.json    --jsonArray

# Option B: MongoDB Compass
# Create database urbanshelf_retail -> create collections customers, products, orders
# -> Add Data -> Import JSON or CSV file -> select each JSON file.
```

> **Note:** Task 4/5 screenshots in the submission PDF were executed inside Atlas database `sample_mflix`. Re-running against a dedicated database (`urbanshelf_retail`) is recommended for clean isolation.

## 4. Query Execution Order

1. Import `customers.json`, `products.json`, and `orders.json` (in `data/`).
2. Run validation checks in `queries/cleaning/` (Checks 1–7: duplicates, missing values, types, dates, spelling/category variants, ranges/math, broken references).
3. Save/verify validation outputs in `results/cleaned/`.
4. Run analytical queries Q1–Q6 in `queries/query_result/` (and optional `$lookup` checks).
5. Save/verify query outputs in `results/query/`.

## 5. Expected Results

### Validation Summary (Before vs. After)
* **Total documents:** 40 → 40 (`customers`: 10, `products`: 12, `orders`: 18 / 28 line items)
* **All 7 checks (duplicates, missing values, types, dates, category variants, ranges/math, broken references):** 0 errors before → 0 errors after (PASS)

### Analytical Query Outputs (Q1–Q6)
| Query | Matches | Key Result & Recommendation |
| --- | --- | --- |
| Q1 — Open orders | 3 docs | ₹8,845 total: `ORD-1015` (₹3,348, Shipped 14 days), `ORD-1016` (₹3,598, Shipped 9 days), `ORD-1017` (₹1,899, Processing 5 days). Dispatch `ORD-1017`, escalate courier on `ORD-1015`/`ORD-1016`, add SLA alerts (>2d Processing, >5d Shipped). |
| Q2 — Low stock (< 15) | 2 docs | `P202` 20000mAh Power Bank (8 left, ₹699 profit/unit); `P206` Lightweight Hooded Jacket (11 left, ₹1,349 profit/unit). Reorder both; prioritize jacket first; set reorder alert at 15 units. |
| Q3 — Stock cost ≥ ₹25,000 | 4 docs | ₹1,47,830 total: Wireless Earbuds Pro (₹65,100; ~44%), Cotton Crew T-Shirt (₹29,450), Insulated Steel Flask 1L (₹27,520), Slim Fit Chino Trousers (₹25,760). Pause bulk reorders of Wireless Earbuds Pro. |
| Q4 — Margin < 40% | 3 docs | Wireless Earbuds Pro (~38.0%, `VoltEdge`), Cold-Pressed Olive Oil 1L (~38.1%, `PureHarvest`), 20000mAh Power Bank (~38.9%, `VoltEdge`). Exclude from deep discounts, bundle with higher-margin items, review price vs. MRP, and diversify brands. |
| Q5 — Coupon/shipping clashes | 3 docs | `ORD-1002` (`WELCOME100`: ₹100 off − ₹99 shipping = ₹1 net saving); `FESTIVE10` gave ₹800 off across `ORD-1007` (₹500 In-Store) and `ORD-1005` (₹300 Online). Cap/scope percentage promos and waive shipping or add threshold notice on welcome codes. |
| Q6 — Rating < 4.0 | 1 doc (screenshot) | `Raw Forest Honey 500g` (`MeadowJar`, ₹449, 53 in stock). Check freshness/packaging with supplier. *(See Limitations regarding `KoraWear`.)* |

## 6. Limitations

* **Small synthetic dataset:** 40 records demonstrate schema design, validation, and querying, not statistically generalizable retail trends.
* **Static snapshot:** Order ages (14, 9, 5 days) depend on the fixed reference date December 17, 2026.
* **Database name in screenshots:** Original Compass screenshots point to Atlas DB `sample_mflix` rather than `urbanshelf_retail`.
* **Q6 screenshot vs. PDF narrative:** The Q6 Compass screenshot returns 1 document (`Raw Forest Honey 500g`, `MeadowJar`, with exact rating cropped at the bottom edge), while the written recommendation also mentions `KoraWear` Slim Fit Chino Trousers—verify `KoraWear`'s rating directly in `products.json`.
* **Static cleaning state:** Hand-authored JSON passed all 7 checks with 0 errors on initial check, so no destructive repairs were executed.
