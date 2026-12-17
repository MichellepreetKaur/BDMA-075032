1. DATA

This folder contains the original HR Employee Attrition dataset and the cleaned dataset used for analysis.

Dataset Used

File: WA_Fn-UseC_-HR-Employee-Attrition.csv

Total Records: 1,470 employees

Original Attributes: 35 columns

Database: MongoDB

Database Name: sample_mflix

Each row represents one employee and contains information relating to demographics, job role, department, work experience, compensation, employee satisfaction, workplace conditions and attrition status.

Data Import and Preparation

The original CSV dataset was imported into MongoDB Compass and stored in a collection named raw_employees.

The collection was checked to confirm that it contained all 1,470 employee records.

Data quality checks were performed:

Duplicate EmployeeNumber values were checked; no duplicates were identified.

Missing-value checks were performed on the inspected fields.

Three constant and redundant attributes were identified:

EmployeeCount

Over18

StandardHours

These columns were removed using a MongoDB aggregation pipeline with the $project stage.

The cleaned output was saved into a separate collection named cleaned_employees using $out.

The original raw_employees collection was preserved, ensuring that the source data remained unchanged. All subsequent analysis was performed using sample_mflix.cleaned_employees.

Main Categories of Data

Demographics: Age, Gender, MaritalStatus, Education and EducationField.

Work Details: Department, JobRole, JobLevel, BusinessTravel and DistanceFromHome.

Experience and Tenure: TotalWorkingYears, YearsAtCompany, YearsInCurrentRole and YearsSinceLastPromotion.

Compensation: MonthlyIncome, DailyRate, HourlyRate, PercentSalaryHike and StockOptionLevel.

Workplace Experience: JobSatisfaction, EnvironmentSatisfaction, RelationshipSatisfaction, JobInvolvement, WorkLifeBalance and OverTime.

Outcome: Attrition, indicating whether an employee stayed (No) or left (Yes).
