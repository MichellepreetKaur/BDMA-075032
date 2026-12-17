# Assignment 1: MongoDB Basics & Data Preparation — UrbanShelf Retail

**Student:** Michellepreet Kaur  
**Roll Number:** 075032  
**Domain:** Retail (`UrbanShelf Retail`, omnichannel, INR)  
**Total Documents:** 40 (`customers`: 10, `products`: 12, `orders`: 18 / 28 line items)  
**Reference Date Used for Analysis:** December 17, 2026

## 1. Problems Addressed

1. **Q1 — Open / Undelivered Orders:** Identified orders still in `Processing` or `Shipped`, calculated total value at risk, and measured days open as of December 17, 2026.
2. **Q2 — Low-Stock Active Products:** Found active products with fewer than 15 units left and prioritized reorders by per-unit profit.
3. **Q3 — Capital Tied Up in Stock:** Identified products holding ₹25,000 or more in inventory cost (`stock_qty × cost_price`).
4. **Q4 — Low-Margin Active Products:** Detected active items with gross margin under 40% (`(unit_price - cost_price) / unit_price < 0.40`).
5. **Q5 — High Discounts & Shipping-Fee Clashes:** Flagged coupon orders with discounts ≥ ₹300 or where shipping fees offset promo savings.
6. **Q6 — Low-Rated Active Products:** Identified active products rated below 4.0 stars for quality and supplier review.

## 2. Data Source, Document Design & Preparation

* **Source:** Fully synthetic dataset authored manually as JSON and imported via **MongoDB Compass**. No real individuals, phone numbers, or store sales appeared in the records; every record carried `"data_source": "synthetic"`.
* **Collection Grain:**
  * `customers` (10 docs, `C101`–`C110`): represented one customer account with embedded `address` (1:1).
  * `products` (12 docs, `P201`–`P212`): represented one product with pricing, stock, rating, `tags`, and category-specific `specs`.
  * `orders` (18 docs, `ORD-1001`–`ORD-1018`): represented one customer invoice with embedded line-item snapshots (`items[]`).
* **Relationships (Hybrid Model):**
  * Embedded: `customers.address`, `products.specs`, `products.tags`, and `orders.items[]` (snapshots preserved historical invoice prices).
  * Referenced: `orders.customer_id → customers._id` (1:N); `orders.items[].product_id → products._id` (M:N via line items).
* **Generation Rules Applied:**
  * Emails ended with `@example.com`; phones followed `+91-90000-001XX`.
  * Created 4 categories (`Electronics`, `Apparel`, `Home & Kitchen`, `Groceries`), 3 products each, with `unit_price > cost_price`.
  * Applied `line_total = quantity × unit_price` and `total_amount = subtotal − discount_amount + shipping_fee`.
  * Set shipping to ₹99 for `Online` orders with subtotal < ₹1,500, and ₹0 otherwise.
  * Applied coupons: `WELCOME100` (₹100 off ₹1,000+), `SAVE200` (₹200 off ₹2,500+), `FESTIVE10` (10% off, capped at ₹500), or `null` when unused.
  * Used allowed enums: `loyalty_tier` (`Bronze`, `Silver`, `Gold`, `Platinum`); `channel` (`Online`, `In-Store`); `status` (`Delivered`, `Shipped`, `Processing`, `Cancelled`); `payment_method` (`UPI`, `Card`, `Cash` [In-Store only], `NetBanking`).
  * Stored dates as native BSON `Date` objects using Extended JSON `{"$date": "..."}` (`joined_date`: Mar 2024–Aug 2026; `created_at`: Sep 2024–Mar 2026; `order_date`: Sep–Dec 2026).
  * Included intentional test cases: `C110` (0 orders), `P203` (discontinued, 0 stock, 0 orders), and `P202` and `P206` (low stock < 15).

## 3. Query Execution Order Followed

1. Imported `customers.json`, `products.json`, and `orders.json` from `data/`.
2. Executed validation checks in `queries/cleaning/` (Checks 1–7: duplicates, missing values, types, dates, spelling/category variants, ranges/math, broken references).
3. Saved and verified validation outputs in `results/cleaned/`.
4. Executed analytical queries Q1–Q6 in `queries/query_result/` (along with optional `$lookup` checks).
5. Saved and verified query outputs in `results/query/`.

## 4. Results Obtained

### Validation Summary (Before vs. After)
* **Total documents:** 40 → 40 (`customers`: 10, `products`: 12, `orders`: 18 / 28 line items)
* **All 7 checks (duplicates, missing values, types, dates, category variants, ranges/math, broken references):** 0 errors before → 0 errors after (PASS)

### Analytical Query Outputs (Q1–Q6)
| Query | Matches | Result Recorded & Recommendation |
| --- | --- | --- |
| Q1 — Open orders | 3 docs | Totaled ₹8,845: `ORD-1015` (₹3,348, Shipped 14 days), `ORD-1016` (₹3,598, Shipped 9 days), `ORD-1017` (₹1,899, Processing 5 days). Recommended dispatching `ORD-1017`, escalating courier follow-up on `ORD-1015`/`ORD-1016`, and adding SLA alerts (>2d Processing, >5d Shipped). |
| Q2 — Low stock (< 15) | 2 docs | Returned `P202` 20000mAh Power Bank (8 left, ₹699 profit/unit) and `P206` Lightweight Hooded Jacket (11 left, ₹1,349 profit/unit). Recommended reordering both, prioritizing the jacket first, and setting a reorder alert at 15 units. |
| Q3 — Stock cost ≥ ₹25,000 | 4 docs | Totaled ₹1,47,830: Wireless Earbuds Pro (₹65,100; ~44%), Cotton Crew T-Shirt (₹29,450), Insulated Steel Flask 1L (₹27,520), and Slim Fit Chino Trousers (₹25,760). Recommended pausing bulk reorders of Wireless Earbuds Pro. |
| Q4 — Margin < 40% | 3 docs | Returned Wireless Earbuds Pro (~38.0%, `VoltEdge`), Cold-Pressed Olive Oil 1L (~38.1%, `PureHarvest`), and 20000mAh Power Bank (~38.9%, `VoltEdge`). Recommended excluding these from deep discounts, bundling with higher-margin items, checking price vs. MRP, and diversifying brands. |
| Q5 — Coupon/shipping clashes | 3 docs | Flagged `ORD-1002` (`WELCOME100`: ₹100 off − ₹99 shipping = ₹1 net saving) and `FESTIVE10`, which gave ₹800 off across `ORD-1007` (₹500 In-Store) and `ORD-1005` (₹300 Online). Recommended capping/scoping percentage promos and waiving shipping or showing a threshold notice on welcome codes. |
| Q6 — Rating < 4.0 | 1 doc (screenshot) | Returned `Raw Forest Honey 500g` (`MeadowJar`, ₹449, 53 in stock). Recommended checking freshness and packaging with the supplier. *(See Limitations regarding `KoraWear`.)* |

