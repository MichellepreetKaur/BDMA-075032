# Data – HR Employee Attrition Analysis

## 1. Dataset Overview

The project uses the **HR Employee Attrition dataset** (`WA_Fn-UseC_-HR-Employee-Attrition.csv`) to analyse employee attrition and identify workplace factors associated with employees leaving an organisation.

| Dataset Details | Description |
|---|---|
| Dataset | HR Employee Attrition |
| Original file | `WA_Fn-UseC_-HR-Employee-Attrition.csv` |
| Total records | 1,470 employees |
| Original attributes | 35 columns |
| Database | `sample_mflix` |
| Raw collection | `raw_employees` |
| Cleaned collection | `cleaned_employees` |

Each row represents one employee and contains information about their demographics, job role, department, work experience, compensation, satisfaction levels, workplace conditions and attrition status.

## 2. Data Categories

The dataset contains the following major categories:

- **Demographics:** Age, Gender, MaritalStatus, Education and EducationField.
- **Work Details:** Department, JobRole, JobLevel, BusinessTravel and DistanceFromHome.
- **Experience and Tenure:** TotalWorkingYears, YearsAtCompany, YearsInCurrentRole, YearsSinceLastPromotion and YearsWithCurrManager.
- **Compensation:** DailyRate, HourlyRate, MonthlyIncome, MonthlyRate, PercentSalaryHike and StockOptionLevel.
- **Workplace Experience:** JobSatisfaction, EnvironmentSatisfaction, RelationshipSatisfaction, JobInvolvement, WorkLifeBalance and OverTime.
- **Performance and Training:** PerformanceRating and TrainingTimesLastYear.
- **Outcome:** Attrition, indicating whether an employee stayed (`No`) or left (`Yes`).

## 3. Data Import and Cleaning

The original CSV file was imported into MongoDB Compass and stored in the `raw_employees` collection.

The following preparation steps were performed:

1. Verified that the collection contained 1,470 employee records.
2. Checked for duplicate `EmployeeNumber` values; no duplicates were identified.
3. Performed missing-value checks on the inspected fields.
4. Identified three constant columns that did not provide meaningful variation:
   - `EmployeeCount`
   - `Over18`
   - `StandardHours`
5. Used the MongoDB aggregation `$project` stage to exclude these redundant columns.
6. Used `$out` to save the transformed records into a separate collection named `cleaned_employees`.

The original collection was preserved to maintain the source data.

## 4. Final Data Used

All subsequent analysis was performed using:

`sample_mflix.cleaned_employees`

The cleaned collection retained the relevant employee attributes required to investigate attrition patterns across satisfaction, involvement, work-life balance, department, overtime and other workplace factors.

**Note:** The cleaning process focused on removing constant columns. No employee records were removed as part of the documented cleaning process.
