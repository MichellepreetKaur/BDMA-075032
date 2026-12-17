# `data/` — UrbanShelf Retail Dataset

## Purpose
Contained the source JSON collections saved for **Assignment 1: MongoDB Basics & Data Preparation** (Michellepreet Kaur, `075032`). All records were **synthetic** coursework data tagged with `"data_source": "synthetic"`.

## Files & Collection Grain
| File | Collection | Docs | ID Range | What One Document Represented |
| --- | --- | --- | --- | --- |
| `customers.json` | `customers` | 10 | `C101`–`C110` | One customer account and embedded `address` |
| `products.json` | `products` | 12 | `P201`–`P212` | One product with pricing, stock, rating, `tags`, and `specs` |
| `orders.json` | `orders` | 18 | `ORD-1001`–`ORD-1018` | One customer bill with embedded `items[]` (28 line items total) |


## Source & Preparation Rules Applied
* **Creation method:** Authored manually as JSON with MongoDB Extended JSON dates (`{"$date": "..."}`) and imported into MongoDB Compass so timestamps were stored as native BSON `Date` types.
* **Contact formats:** Emails ended in `@example.com`; phones matched `+91-90000-001XX`.
* **Catalog:** Built 4 categories (`Electronics`, `Apparel`, `Home & Kitchen`, `Groceries`), 3 products each, with `unit_price > cost_price`.
* **SKUs:** Assigned `ELEC-001`–`003`, `APPR-001`–`003`, `HOME-001`–`003`, and `GROC-001`–`003`.
* **Geography:** Covered 6 cities (`Delhi`, `Bengaluru`, `Mumbai`, `Hyderabad`, `Pune`, `Chennai`) across 5 states/UTs (`Delhi`, `Karnataka`, `Maharashtra`, `Telangana`, `Tamil Nadu`).
* **Order window & enums:** Spanned Sep–Dec 2026 using `channel` (`Online`, `In-Store`), `status` (`Delivered`, `Shipped`, `Processing`, `Cancelled`), and `payment_method` (`UPI`, `Card`, `Cash` [In-Store only], `NetBanking`).
* **Pricing & coupons:**
  * Computed `line_total = quantity × unit_price`.
  * Computed `total_amount = subtotal − discount_amount + shipping_fee`.
  * Set `shipping_fee = 99` when `Online` and `subtotal < 1500`, and `0` otherwise.
  * Applied `WELCOME100` (₹100 off ₹1,000+), `SAVE200` (₹200 off ₹2,500+), `FESTIVE10` (10% off, cap ₹500), or `null` when unused.
* **Built-in edge cases:** Included `C110` (0 orders), `P203` (discontinued, 0 stock, 0 orders), and `P202` and `P206` (low stock < 15).


In MongoDB Compass, the collections were imported via: connected → opened database → selected collection → **Add Data → Import JSON or CSV file**.

## Counts Verified After Import
* `customers`: **10** documents
* `products`: **12** documents
* `orders`: **18** documents (**28** embedded line items)

