// Assignment 1 — Reproducible Validation Audit (UrbanShelf Retail)
// File: assignment1/scripts/01_validate_data.js
// Usage: Select your database first (e.g., `use <your_db_name>`), then run this file.

(() => {
  print("=================================================================");
  print("URBANSHELF RETAIL — DATA VALIDATION LOG (15 CHECKS)");
  print("Database: " + db.getName());
  print("Audit Timestamp (UTC): " + new Date().toISOString());
  print("=================================================================");

  const customersCol = db.getCollection("customers");
  const productsCol  = db.getCollection("products");
  const ordersCol    = db.getCollection("orders");

  const report = [];
  function recordCheck(id, checkName, expected, actual, passed, details) {
    report.push({ id, status: passed ? "PASS" : "FAIL" });
    print(`\n[${passed ? "PASS" : "FAIL"}] ${id} — ${checkName}`);
    print(`  Expected: ${expected}`);
    print(`  Actual:   ${actual}`);
    if (details && details.length > 0) {
      print("  Details:");
      details.slice(0, 10).forEach(d => print("    - " + JSON.stringify(d)));
      if (details.length > 10) print(`    ... (${details.length - 10} more)`);
    }
  }

  // 1. Counts & synthetic label
  const cCount = customersCol.countDocuments({});
  const pCount = productsCol.countDocuments({});
  const oCount = ordersCol.countDocuments({});
  const totalDocs = cCount + pCount + oCount;

  recordCheck(
    "V1.1", "Expected collection document counts",
    "customers=10, products=12, orders=18 (total=40)",
    `customers=${cCount}, products=${pCount}, orders=${oCount} (total=${totalDocs})`,
    cCount === 10 && pCount === 12 && oCount === 18
  );

  if (totalDocs === 0) {
    print("\n[ERROR] No documents found. Run `use <your_db_name>` first.");
    return;
  }

  const nonSynthetic = [
    ...customersCol.find({ data_source: { $ne: "synthetic" } }, { _id: 1, data_source: 1 }).toArray().map(d => ({ col: "customers", ...d })),
    ...productsCol.find({ data_source: { $ne: "synthetic" } }, { _id: 1, data_source: 1 }).toArray().map(d => ({ col: "products", ...d })),
    ...ordersCol.find({ data_source: { $ne: "synthetic" } }, { _id: 1, data_source: 1 }).toArray().map(d => ({ col: "orders", ...d }))
  ];
  recordCheck("V1.2", "All documents labeled data_source = 'synthetic'", "0 unlabeled", `${nonSynthetic.length} issues`, nonSynthetic.length === 0, nonSynthetic);

  // 2. Duplicate identifiers / contacts
  function findDuplicates(col, field) {
    return col.aggregate([
      { $group: { _id: "$" + field, count: { $sum: 1 }, ids: { $push: "$_id" } } },
      { $match: { count: { $gt: 1 } } }
    ]).toArray();
  }
  const dupEmails = findDuplicates(customersCol, "email");
  const dupPhones = findDuplicates(customersCol, "phone");
  const dupSkus   = findDuplicates(productsCol, "sku");
  recordCheck(
    "V2.1", "No duplicate customer emails, phones, or product SKUs",
    "0 duplicate groups",
    `emails=${dupEmails.length}, phones=${dupPhones.length}, skus=${dupSkus.length}`,
    dupEmails.length === 0 && dupPhones.length === 0 && dupSkus.length === 0,
    [...dupEmails.map(d => ({ field: "email", ...d })), ...dupPhones.map(d => ({ field: "phone", ...d })), ...dupSkus.map(d => ({ field: "sku", ...d }))]
  );

  // 3. Missing / null / empty required fields
  function findMissing(col, colName, requiredFields) {
    const orClauses = requiredFields.flatMap(f => [{ [f]: { $exists: false } }, { [f]: null }, { [f]: "" }]);
    return col.find({ $or: orClauses }, { _id: 1 }).toArray().map(d => ({ col: colName, _id: d._id }));
  }
  const missingCust = findMissing(customersCol, "customers", [
    "_id", "full_name", "email", "phone", "loyalty_tier", "loyalty_points",
    "marketing_opt_in", "joined_date", "address.city", "address.state", "address.pincode"
  ]);
  const missingProd = findMissing(productsCol, "products", [
    "_id", "sku", "name", "category", "brand", "unit_price", "cost_price",
    "stock_qty", "rating", "is_active", "tags", "specs", "created_at"
  ]);
  // orders.coupon_code is intentionally nullable when no coupon is applied
  const missingOrd = findMissing(ordersCol, "orders", [
    "_id", "customer_id", "order_date", "channel", "status", "payment_method",
    "items", "subtotal", "discount_amount", "shipping_fee", "total_amount", "delivery_city"
  ]);
  const emptyItems = ordersCol.find({ items: { $size: 0 } }, { _id: 1 }).toArray();
  const allMissing = [...missingCust, ...missingProd, ...missingOrd, ...emptyItems];
  recordCheck("V3.1", "No missing/null/empty required fields (excluding nullable coupon_code)", "0 issues", `${allMissing.length} issues`, allMissing.length === 0, allMissing);

  // 4. Native BSON types
  const badDateTypes = [
    ...customersCol.find({ joined_date: { $not: { $type: "date" } } }, { _id: 1 }).toArray().map(d => ({ col: "customers", field: "joined_date", _id: d._id })),
    ...productsCol.find({ created_at: { $not: { $type: "date" } } }, { _id: 1 }).toArray().map(d => ({ col: "products", field: "created_at", _id: d._id })),
    ...ordersCol.find({ order_date: { $not: { $type: "date" } } }, { _id: 1 }).toArray().map(d => ({ col: "orders", field: "order_date", _id: d._id }))
  ];
  recordCheck("V4.1", "Date fields stored as native BSON Date objects", "0 non-Date fields", `${badDateTypes.length} issues`, badDateTypes.length === 0, badDateTypes);

  const badValueTypes = [
    ...customersCol.find({ $or: [{ loyalty_points: { $not: { $type: "number" } } }, { marketing_opt_in: { $not: { $type: "bool" } } }] }, { _id: 1 }).toArray().map(d => ({ col: "customers", _id: d._id })),
    ...productsCol.find({ $or: [
      { unit_price: { $not: { $type: "number" } } }, { cost_price: { $not: { $type: "number" } } },
      { stock_qty: { $not: { $type: "number" } } }, { rating: { $not: { $type: "number" } } },
      { is_active: { $not: { $type: "bool" } } }, { tags: { $not: { $type: "array" } } }
    ] }, { _id: 1 }).toArray().map(d => ({ col: "products", _id: d._id })),
    ...ordersCol.find({ $or: [
      { items: { $not: { $type: "array" } } }, { subtotal: { $not: { $type: "number" } } },
      { discount_amount: { $not: { $type: "number" } } }, { shipping_fee: { $not: { $type: "number" } } },
      { total_amount: { $not: { $type: "number" } } }
    ] }, { _id: 1 }).toArray().map(d => ({ col: "orders", _id: d._id }))
  ];
  recordCheck("V4.2", "Numeric, boolean, and array fields hold proper BSON types", "0 type mismatches", `${badValueTypes.length} issues`, badValueTypes.length === 0, badValueTypes);

  // 5. Formats, ranges & coverage
  const badFormats = customersCol.find({
    $or: [
      { email: { $not: { $regex: /@example\.com$/ } } },
      { phone: { $not: { $regex: /^\+91-90000-001\d{2}$/ } } }
    ]
  }, { _id: 1, email: 1, phone: 1 }).toArray();
  recordCheck("V5.1", "Synthetic email (@example.com) & phone (+91-90000-001XX) format", "0 violations", `${badFormats.length} issues`, badFormats.length === 0, badFormats);

  const badProductRanges = productsCol.find({
    $or: [
      { $expr: { $lte: ["$unit_price", "$cost_price"] } },
      { cost_price: { $lte: 0 } }, { stock_qty: { $lt: 0 } },
      { rating: { $lt: 0 } }, { rating: { $gt: 5 } }
    ]
  }, { _id: 1, unit_price: 1, cost_price: 1, stock_qty: 1, rating: 1 }).toArray();
  recordCheck("V5.2", "Product ranges (unit_price > cost_price > 0, stock >= 0, rating 0-5)", "0 violations", `${badProductRanges.length} issues`, badProductRanges.length === 0, badProductRanges);

  const catCounts = productsCol.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]).toArray();
  recordCheck(
    "V5.3", "Catalog balance: 4 categories x 3 products",
    "4 categories x 3 products",
    catCounts.map(c => `${c._id}:${c.count}`).join(", "),
    catCounts.length === 4 && catCounts.every(c => c.count === 3)
  );

  const cities = ordersCol.distinct("delivery_city");
  const statuses = ordersCol.distinct("status");
  const payMethods = ordersCol.distinct("payment_method");
  const outOfWindow = ordersCol.find({
    $or: [
      { order_date: { $lt: new Date("2026-09-01T00:00:00Z") } },
      { order_date: { $gte: new Date("2027-01-01T00:00:00Z") } }
    ]
  }, { _id: 1, order_date: 1 }).toArray();
  recordCheck(
    "V5.4", "Order coverage (Sep-Dec 2026, 6 cities, 4 statuses, 4 payment methods)",
    "0 out-of-window; cities=6, statuses=4, payments=4",
    `outOfWindow=${outOfWindow.length}; cities=${cities.length} [${cities.sort().join(", ")}]; statuses=${statuses.length} [${statuses.sort().join(", ")}]; payments=${payMethods.length} [${payMethods.sort().join(", ")}]`,
    outOfWindow.length === 0 && cities.length === 6 && statuses.length === 4 && payMethods.length === 4,
    outOfWindow
  );

  // 6. Bill math, shipping & coupons
  const mathIssues = [];
  const shippingIssues = [];
  const couponIssues = [];
  ordersCol.find({}).forEach(o => {
    let computedSubtotal = 0;
    (o.items || []).forEach((item, idx) => {
      const expectedLine = item.quantity * item.unit_price;
      if (item.line_total !== expectedLine) {
        mathIssues.push({ order_id: o._id, issue: `items[${idx}].line_total mismatch`, stored: item.line_total, expected: expectedLine });
      }
      computedSubtotal += item.line_total;
    });
    if (o.subtotal !== computedSubtotal) mathIssues.push({ order_id: o._id, issue: "subtotal mismatch", stored: o.subtotal, expected: computedSubtotal });
    const expectedTotal = o.subtotal - o.discount_amount + o.shipping_fee;
    if (o.total_amount !== expectedTotal) mathIssues.push({ order_id: o._id, issue: "total_amount mismatch", stored: o.total_amount, expected: expectedTotal });

    const isOnline = String(o.channel || "").toLowerCase() === "online";
    const expectedShipping = (isOnline && o.subtotal < 1500) ? 99 : 0;
    if (o.shipping_fee !== expectedShipping) shippingIssues.push({ order_id: o._id, channel: o.channel, subtotal: o.subtotal, stored: o.shipping_fee, expected: expectedShipping });

    const code = o.coupon_code;
    if (!code) {
      if (o.discount_amount !== 0) couponIssues.push({ order_id: o._id, coupon_code: code, discount_amount: o.discount_amount, note: "discount without coupon" });
    } else if (code === "WELCOME100") {
      if (o.subtotal < 1000 || o.discount_amount !== 100) couponIssues.push({ order_id: o._id, coupon_code: code, subtotal: o.subtotal, discount_amount: o.discount_amount, expected: 100 });
    } else if (code === "SAVE200") {
      if (o.subtotal < 2500 || o.discount_amount !== 200) couponIssues.push({ order_id: o._id, coupon_code: code, subtotal: o.subtotal, discount_amount: o.discount_amount, expected: 200 });
    } else if (code === "FESTIVE10") {
      const expectedDisc = Math.min(Math.round(o.subtotal * 0.10), 500);
      if (o.discount_amount !== expectedDisc) couponIssues.push({ order_id: o._id, coupon_code: code, subtotal: o.subtotal, discount_amount: o.discount_amount, expected: expectedDisc });
    } else {
      couponIssues.push({ order_id: o._id, coupon_code: code, note: "unknown coupon" });
    }
  });
  recordCheck("V6.1", "Order line_total, subtotal, and total_amount math", "0 mismatches", `${mathIssues.length} issues`, mathIssues.length === 0, mathIssues);
  recordCheck("V6.2", "Shipping fee rule (INR 99 if Online & subtotal < 1,500; else 0)", "0 mismatches", `${shippingIssues.length} issues`, shippingIssues.length === 0, shippingIssues);
  recordCheck("V6.3", "Coupon eligibility, discount amount, and INR 500 cap", "0 mismatches", `${couponIssues.length} issues`, couponIssues.length === 0, couponIssues);

  // 7. Referential integrity & intentional edge cases
  const orphanCustomers = ordersCol.aggregate([
    { $lookup: { from: "customers", localField: "customer_id", foreignField: "_id", as: "cust" } },
    { $match: { cust: { $size: 0 } } },
    { $project: { _id: 1, customer_id: 1 } }
  ]).toArray();
  const orphanProducts = ordersCol.aggregate([
    { $unwind: "$items" },
    { $lookup: { from: "products", localField: "items.product_id", foreignField: "_id", as: "prod" } },
    { $match: { prod: { $size: 0 } } },
    { $project: { _id: 1, product_id: "$items.product_id" } }
  ]).toArray();
  recordCheck(
    "V7.1", "Referential integrity (customer_id & items[].product_id)",
    "0 orphan customer refs, 0 orphan product refs",
    `orphanCustomers=${orphanCustomers.length}, orphanProducts=${orphanProducts.length}`,
    orphanCustomers.length === 0 && orphanProducts.length === 0,
    [...orphanCustomers, ...orphanProducts]
  );

  const c110Orders = ordersCol.countDocuments({ customer_id: "C110" });
  const p203Doc = productsCol.findOne({ _id: "P203" });
  const p203Orders = ordersCol.countDocuments({ "items.product_id": "P203" });
  const p202Doc = productsCol.findOne({ _id: "P202" });
  const p206Doc = productsCol.findOne({ _id: "P206" });
  const edgeOk = Boolean(
    c110Orders === 0 &&
    p203Doc && p203Doc.is_active === false && p203Doc.stock_qty === 0 && p203Orders === 0 &&
    p202Doc && p202Doc.stock_qty < 15 &&
    p206Doc && p206Doc.stock_qty < 15
  );
  recordCheck(
    "V7.2", "Intentional edge cases (C110=0 orders; P203 inactive/0/0; P202 & P206 <15)",
    "All 4 edge cases verified",
    `C110_orders=${c110Orders}, P203_active=${p203Doc ? p203Doc.is_active : "MISSING"}, P203_stock=${p203Doc ? p203Doc.stock_qty : "MISSING"}, P203_orders=${p203Orders}, P202_stock=${p202Doc ? p202Doc.stock_qty : "MISSING"}, P206_stock=${p206Doc ? p206Doc.stock_qty : "MISSING"}`,
    edgeOk
  );

  // Summary
  const passedCount = report.filter(r => r.status === "PASS").length;
  const failedCount = report.length - passedCount;
  print("\n=================================================================");
  print(`VALIDATION SUMMARY: ${passedCount}/${report.length} CHECKS PASSED | ${failedCount} FAILED`);
  print("=================================================================");
})();
