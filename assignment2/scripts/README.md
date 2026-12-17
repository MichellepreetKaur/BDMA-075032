# Scripts – HR Employee Attrition Analysis

## 1. Overview

This folder contains the MongoDB aggregation pipelines used for data cleaning, employee attrition analysis and the calculation of business metrics.

All queries were executed in MongoDB Compass using the cleaned collection:

`sample_mflix.cleaned_employees`

The scripts were organised into data preparation, individual factor analysis and combined factor analysis.

## 2. Data Cleaning Script

**Purpose:** Prepare the original employee dataset for analysis.

The cleaning pipeline performed the following operations:

1. Used `$project` to select relevant employee attributes.
2. Removed the constant fields `EmployeeCount`, `Over18` and `StandardHours`.
3. Used `$out` to create the cleaned collection `cleaned_employees`.
4. Preserved the original `raw_employees` collection.

This ensured that the analysis was conducted using the relevant employee attributes without modifying the original dataset.

## 3. Individual Analysis Scripts – Queries 1–10

### Query 1 – Overall Attrition
- Grouped employees using the `Attrition` field.
- Used `$sum` to calculate the number of employees in each category.
- Calculated the overall attrition percentage.

### Query 2 – Job Satisfaction
- Grouped employees by `JobSatisfaction`.
- Calculated total employees and employee exits for each score.
- Calculated the attrition rate for each satisfaction level.

### Query 3 – Environment Satisfaction
- Grouped employees by `EnvironmentSatisfaction`.
- Calculated employee counts and attrition percentages across scores 1–4.

### Query 4 – Relationship Satisfaction
- Grouped employees by `RelationshipSatisfaction`.
- Calculated employee exits and attrition rates for each score.

### Query 5 – Work-Life Balance
- Grouped employees by `WorkLifeBalance`.
- Compared attrition percentages across the four work-life balance levels.

### Query 6 – Job Involvement
- Grouped employees by `JobInvolvement`.
- Calculated employee counts, exits and attrition rates for each involvement score.

### Query 7 – Average Satisfaction Comparison
- Grouped employees according to `Attrition`.
- Used `$avg` to calculate average scores for:
  - JobSatisfaction
  - EnvironmentSatisfaction
  - RelationshipSatisfaction
  - WorkLifeBalance
  - JobInvolvement
- Compared the average scores of employees who stayed and those who left.

### Query 8 – Department Analysis
- Grouped employees by `Department`.
- Calculated department-wise employee counts and exits.
- Derived attrition percentages for each department.

### Query 9 – Overtime and Job Satisfaction
- Grouped employees using both `OverTime` and `JobSatisfaction`.
- Calculated employee counts and exits for each combination.
- Compared attrition rates across overtime and satisfaction categories.

### Query 10 – Promotion Interval Analysis
- Examined employee attrition across groups based on `YearsSinceLastPromotion`.
- Calculated attrition and average job satisfaction for the promotion-interval groups.

## 4. Combined Analysis Scripts – Queries 11–13

These scripts were developed to examine the interaction of two workplace conditions rather than studying each factor independently.

### Query 11 – Low Job Satisfaction + Low Job Involvement

**Filtering conditions:**
- `JobSatisfaction <= 2`
- `JobInvolvement <= 2`

The pipeline:
- Identified employees meeting both conditions using `$match`.
- Calculated the group size and number of employees who left.
- Calculated the group's attrition percentage.
- Compared the results with employees outside the flagged group.
- Calculated average satisfaction and involvement scores.

### Query 12 – Overtime + Poor Work-Life Balance

**Filtering conditions:**
- `OverTime = "Yes"`
- `WorkLifeBalance <= 2`

The pipeline:
- Filtered employees working overtime and reporting poor work-life balance.
- Counted employees and exits in the group.
- Calculated the attrition rate.
- Compared it with the remaining employees.
- Calculated the average work-life balance score.

### Query 13 – Low Environment Satisfaction + Low Relationship Satisfaction

**Filtering conditions:**
- `EnvironmentSatisfaction <= 2`
- `RelationshipSatisfaction <= 2`

The pipeline:
- Identified employees experiencing both conditions.
- Calculated group size and employee exits.
- Derived the attrition percentage.
- Compared the group with all other employees.
- Calculated average environment and relationship satisfaction scores.

## 5. MongoDB Operators Used

The aggregation pipelines used the following MongoDB operators:

| Operator | Purpose |
|---|---|
| `$match` | Filtered records based on specified conditions. |
| `$group` | Grouped employees by categories or combinations of factors. |
| `$sum` | Counted employees and employee exits. |
| `$avg` | Calculated average satisfaction and other numerical values. |
| `$cond` | Applied conditional logic for counting employees who left. |
| `$project` | Selected fields and created calculated output fields. |
| `$sort` | Sorted query results for comparison. |
| `$divide` | Calculated ratios and attrition rates. |
| `$multiply` | Converted ratios into percentages. |
| `$out` | Saved the cleaned aggregation output into a new collection. |

## 6. Output and Visualisation

The query outputs were used to create visualisations in MongoDB Charts.

The charts covered:
- Overall attrition distribution.
- Satisfaction-wise attrition.
- Environment and relationship satisfaction.
- Work-life balance and job involvement.
- Department-wise attrition.
- Overtime and job satisfaction.
- Comparison of the three combined workplace challenges.

These visualisations supported the interpretation of the query results and helped identify the most important areas for employee retention.

