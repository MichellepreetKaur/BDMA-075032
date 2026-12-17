// Assignment 1 — Reproducible Analytical Queries (UrbanShelf Retail)
// File: assignment1/scripts/02_queries.js
// Usage: Run 00_fix_dates.js and 01_validate_data.js first.
//        In mongosh / Compass shell, select your database (`use <your_db_name>`),
//        then run or paste this script. No connection string or password needed.

(() => {
  const ordersCol = db.getCollection("orders");
  const productsCol = db.getCollection("products");

  // Fixed reference date matching Task 5 (Dec 17, 2026) so day counts stay reproducible
  const REFERENCE_DATE = new Date("2026-12-17T00:00:00Z");

  print("=================================================================");
  print("URBANSHELF RETAIL — MONGODB QUERY OUTPUTS (TASK 5: Q1-Q6)");
  print("Database: " + db.getName());
  print("Reference Date (UTC): " + REFERENCE_DATE.toISOString());
  print("Distinct Order Statuses: " + JSON.stringify(ordersCol.distinct("status")));
  print("=================================================================");

  if (ordersCol.countDocuments({}) === 0 || productsCol.countDocuments({}) === 0) {
    print("\n[ERROR] Collections are empty in '" + db.getName() + "'. Run `use <your_db_name>` first.");
    return;
  }

  // ---------------------------------------------------------------------------
  // Q1: Which orders are still not delivered?
  // Expected: 3 orders totaling INR 8,845 (ORD-1015, ORD-1016, ORD-1017)
  // Note: If your 4th order status is also open (e.g., "Pending"), add it to $in.
  // ---------------------------------------------------------------------------
  print("\n--- Q1: Open / Undelivered Orders ---");
  const q1Rows = ordersCol.aggregate([
    { $match: { status: { $in: ["Processing", "Shipped"] } } },
    {
      $project: {
        _id: 1,
        customer_id: 1,
        order_date: 1,
        status: 1,
        total_amount: 1,
        days_open: {
          $dateDiff: {
            startDate: "$order_date",
            endDate: REFERENCE_DATE,
            unit: "day"
          }
        }
      }
    },
    { $sort: { order_date: 1 } }
  ]).toArray();
  const q1TotalValue = q1Rows.reduce((acc, r) => acc + (r.total_amount || 0), 0);
  printjson({ count: q1Rows.length, total_open_value_inr: q1TotalValue, orders: q1Rows });

  // ---------------------------------------------------------------------------
  // Q2: Which active products are running low on stock (< 15 units)?
  // Expected: 2 products (20000mAh Power Bank: 8, Lightweight Hooded Jacket: 11)
  // ---------------------------------------------------------------------------
  print("\n--- Q2: Active Low-Stock Products (stock_qty < 15) ---");
  const q2Rows = productsCol.aggregate([
    { $match: { is_active: true, stock_qty: { $lt: 15 } } },
    {
      $project: {
        _id: 1,
        sku: 1,
        name: 1,
        brand: 1,
        stock_qty: 1,
        unit_price: 1,
        cost_price: 1,
        unit_profit_inr: { $subtract: ["$unit_price", "$cost_price"] }
      }
    },
    { $sort: { stock_qty: 1 } }
  ]).toArray();
  printjson({ count: q2Rows.length, products: q2Rows });

  // ---------------------------------------------------------------------------
  // Q3: Which products have the most money stuck in stock (>= INR 25,000)?
  // Expected: 4 products totaling INR 1,47,830
  // ---------------------------------------------------------------------------
  print("\n--- Q3: Products Holding >= INR 25,000 in Inventory Cost ---");
  const q3Rows = productsCol.aggregate([
    {
      $project: {
        _id: 1,
        name: 1,
        category: 1,
        stock_qty: 1,
        cost_price: 1,
        inventory_value_inr: { $multiply: ["$stock_qty", "$cost_price"] }
      }
    },
    { $match: { inventory_value_inr: { $gte: 25000 } } },
    { $sort: { inventory_value_inr: -1 } }
  ]).toArray();
  const q3Total = q3Rows.reduce((acc, r) => acc + r.inventory_value_inr, 0);
  printjson({ count: q3Rows.length, total_tied_up_capital_inr: q3Total, products: q3Rows });

  // ---------------------------------------------------------------------------
  // Q4: Which active products make less than 40% profit margin?
  // Expected: 3 products (~38.0%, ~38.1%, ~38.9%)
  // ---------------------------------------------------------------------------
  print("\n--- Q4: Active Products with Profit Margin < 40% ---");
  const q4Rows = productsCol.aggregate([
    { $match: { is_active: true } },
    {
      $project: {
        _id: 1,
        name: 1,
        brand: 1,
        unit_price: 1,
        cost_price: 1,
        margin_pct: {
          $round: [
            {
              $multiply: [
                { $divide: [{ $subtract: ["$unit_price", "$cost_price"] }, "$unit_price"] },
                100
              ]
            },
            1
          ]
        }
      }
    },
    { $match: { margin_pct: { $lt: 40 } } },
    { $sort: { margin_pct: 1 } }
  ]).toArray();
  printjson({ count: q4Rows.length, products: q4Rows });

  // ---------------------------------------------------------------------------
  // Q5: Which coupon orders gave big discounts or clashed with shipping fees?
  // Expected: ORD-1002 (WELCOME100 clash) & FESTIVE10 (INR 800 off across 2 orders)
  // ---------------------------------------------------------------------------
  print("\n--- Q5: Coupon Orders — Discount vs. Shipping Fee ---");
  const q5Rows = ordersCol.aggregate([
    { $match: { coupon_code: { $ne: null } } },
    {
      $project: {
        _id: 1,
        order_date: 1,
        channel: 1,
        subtotal: 1,
        coupon_code: 1,
        discount_amount: 1,
        shipping_fee: 1,
        total_amount: 1,
        net_savings_after_shipping_inr: { $subtract: ["$discount_amount", "$shipping_fee"] }
      }
    },
    { $sort: { discount_amount: -1, order_date: 1 } }
  ]).toArray();
  const q5Summary = ordersCol.aggregate([
    { $match: { coupon_code: { $ne: null } } },
    {
      $group: {
        _id: "$coupon_code",
        order_count: { $sum: 1 },
        total_discount_inr: { $sum: "$discount_amount" },
        total_shipping_inr: { $sum: "$shipping_fee" }
      }
    },
    { $sort: { total_discount_inr: -1 } }
  ]).toArray();
  printjson({ coupon_orders_count: q5Rows.length, by_coupon: q5Summary, orders: q5Rows });

  // ---------------------------------------------------------------------------
  // Q6: Which active products have lower customer ratings (below 4.0)?
  // ---------------------------------------------------------------------------
  print("\n--- Q6: Active Products with Rating < 4.0 ---");
  const q6Rows = productsCol.find(
    { is_active: true, rating: { $lt: 4 } },
    { _id: 1, name: 1, brand: 1, category: 1, rating: 1, stock_qty: 1 }
  ).sort({ rating: 1 }).toArray();
  printjson({ count: q6Rows.length, products: q6Rows });

  print("\n=================================================================");
  print("ALL 6 QUERIES COMPLETED SUCCESSFULLY");
  print("=================================================================");
})();
