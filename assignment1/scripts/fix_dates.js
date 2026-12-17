// Assignment 1 — Cleaning Script: Convert Extended JSON Date Objects to BSON Date
// File: assignment1/scripts/00_fix_dates.js
// Usage: Select your database first (e.g., `use <your_db_name>`), then run this file.

(() => {
  print("=================================================================");
  print("URBANSHELF RETAIL — DATA CLEANING LOG (DATE CONVERSION)");
  print("Database: " + db.getName());
  print("Run Timestamp (UTC): " + new Date().toISOString());
  print("=================================================================");

  function fixDateField(colName, field) {
    const col = db.getCollection(colName);
    const beforeNonDate = col.countDocuments({ [field]: { $not: { $type: "date" } } });
    let converted = 0;
    let skipped = 0;

    col.find().forEach(doc => {
      const val = doc[field];
      if (val && !(val instanceof Date) && typeof val === "object" && typeof val["$date"] === "string") {
        const parsed = new Date(val["$date"]);
        if (!Number.isNaN(parsed.getTime())) {
          col.updateOne({ _id: doc._id }, { $set: { [field]: parsed } });
          converted++;
        } else {
          print(`  [WARN] Invalid date in ${colName}._id=${doc._id}.${field}: ${val["$date"]}`);
          skipped++;
        }
      }
    });

    const afterNonDate = col.countDocuments({ [field]: { $not: { $type: "date" } } });
    print(
      `[CLEAN] ${colName}.${field} | Non-Date before: ${beforeNonDate} | Converted: ${converted} | Skipped: ${skipped} | Non-Date after: ${afterNonDate}`
    );
  }

  fixDateField("customers", "joined_date");
  fixDateField("products", "created_at");
  fixDateField("orders", "order_date");

  print("=================================================================");
  print("CLEANING COMPLETE");
  print("=================================================================");
})();
