# Results – HR Employee Attrition Analysis

## 1. Overview

This folder contains the outputs of the MongoDB aggregation queries and the visualisations developed to identify the factors associated with employee attrition.

The analysis was conducted through 13 queries, beginning with individual employee-related factors and progressing towards combined workplace challenges.

## 2. Overall Attrition

The dataset contains 1,470 employees.

| Employee Status | Count | Percentage |
|---|---:|---:|
| Stayed | 1,233 | 83.88% |
| Left | 237 | 16.12% |
| **Total** | **1,470** | **100%** |

The overall employee attrition rate was **16.12%**.

## 3. Individual Factor Analysis – Queries 1–10

### Query 1: Overall Attrition
Calculated the total number and percentage of employees who stayed and left. This established the baseline attrition rate.

### Query 2: Job Satisfaction
Analysed attrition across job satisfaction scores.

| Score | Attrition Rate |
|---|---:|
| 1 | 22.84% |
| 2 | 16.43% |
| 3 | 16.52% |
| 4 | 11.33% |

Employees with the lowest job satisfaction recorded the highest attrition rate.

### Query 3: Environment Satisfaction

| Score | Attrition Rate |
|---|---:|
| 1 | 25.35% |
| 2 | 14.98% |
| 3 | 13.69% |
| 4 | 13.45% |

Lower environment satisfaction was associated with higher attrition.

### Query 4: Relationship Satisfaction

| Score | Attrition Rate |
|---|---:|
| 1 | 20.65% |
| 2 | 14.85% |
| 3 | 15.47% |
| 4 | 14.81% |

Employees with the lowest relationship satisfaction showed the highest attrition.

### Query 5: Work-Life Balance

| Score | Attrition Rate |
|---|---:|
| 1 | 31.25% |
| 2 | 16.86% |
| 3 | 14.22% |
| 4 | 17.65% |

Poor work-life balance showed a strong association with employee attrition.

### Query 6: Job Involvement

| Score | Attrition Rate |
|---|---:|
| 1 | 33.73% |
| 2 | 18.93% |
| 3 | 14.40% |
| 4 | 9.03% |

Employees with lower job involvement recorded higher attrition rates.

### Query 7: Average Satisfaction Comparison

Compared the average satisfaction scores of employees who stayed and those who left.

| Dimension | Stayed | Left |
|---|---:|---:|
| Job Satisfaction | 2.78 | 2.47 |
| Environment Satisfaction | 2.77 | 2.46 |
| Relationship Satisfaction | 2.73 | 2.60 |
| Work-Life Balance | 2.78 | 2.66 |
| Job Involvement | 2.77 | 2.52 |

Employees who left had lower average scores across all five dimensions.

### Query 8: Department-Wise Attrition

| Department | Attrition Rate |
|---|---:|
| Sales | 20.63% |
| HR | 19.05% |
| R&D | 13.84% |

Sales recorded the highest departmental attrition rate.

### Query 9: Overtime and Job Satisfaction

Analysed attrition by combining overtime status with job satisfaction.

**Employees working overtime:**

| Job Satisfaction | Attrition Rate |
|---|---:|
| 1 | 35.71% |
| 2 | 37.68% |
| 3 | 33.88% |
| 4 | 21.13% |

**Employees not working overtime:**

- Satisfaction score 1: 17.56%
- Satisfaction score 4: 6.94%

Employees working overtime, particularly those with lower satisfaction, showed higher attrition.

### Query 10: Time Since Last Promotion

Examined attrition and average job satisfaction across promotion-interval groups. The numerical output was not available in the final report, so no specific finding is reported.

## 4. Combined Factor Analysis – Queries 11–13

The final three queries combined related employee factors to identify groups experiencing multiple workplace challenges. Each group was compared with the remaining employees.

### Query 11: Low Job Satisfaction + Low Job Involvement

**Conditions:**
- JobSatisfaction <= 2
- JobInvolvement <= 2

| Measure | Result |
|---|---:|
| Employees in group | 180 |
| Employees who left | 49 |
| Group attrition rate | 27.22% |
| Other employees' attrition rate | 14.57% |

This group showed higher attrition, indicating the importance of employee engagement and involvement.

### Query 12: Overtime + Poor Work-Life Balance

**Conditions:**
- OverTime = Yes
- WorkLifeBalance <= 2

| Measure | Result |
|---|---:|
| Employees in group | 126 |
| Employees who left | 42 |
| Group attrition rate | 33.33% |
| Other employees' attrition rate | 14.51% |

This group recorded the highest attrition rate among the three combined analyses.

### Query 13: Low Environment Satisfaction + Low Relationship Satisfaction

**Conditions:**
- EnvironmentSatisfaction <= 2
- RelationshipSatisfaction <= 2

| Measure | Result |
|---|---:|
| Employees in group | 230 |
| Employees who left | 50 |
| Group attrition rate | 21.74% |
| Other employees' attrition rate | 15.08% |

This highlighted the importance of workplace environment, manager support and employee relationships.

## 5. Key Findings

| Combined Challenge | Employees | Attrition Rate |
|---|---:|---:|
| Overtime + Poor Work-Life Balance | 126 | 33.33% |
| Low Job Satisfaction + Low Job Involvement | 180 | 27.22% |
| Low Environment + Low Relationship Satisfaction | 230 | 21.74% |

The strongest observed attrition association was among employees experiencing overtime alongside poor work-life balance.

The workplace-experience group was the largest identified group, with 230 employees, and should also receive attention.

## 6. Recommendations

1. **Workload Management:** Review overtime patterns, staffing levels and workload distribution to promote sustainable working arrangements.
2. **Employee Engagement:** Improve recognition, role clarity, employee participation and development opportunities.
3. **Workplace Experience:** Strengthen manager support, communication and team relationships.

## 7. Conclusion

The analysis identified three important areas for improving employee retention: workload sustainability, employee engagement and workplace experience.

The organisation should prioritise overtime and work-life balance while also addressing employee involvement and workplace conditions.

**Limitation:** The findings represent associations, not proof of causation. The three combined groups may overlap, so their counts should not be added to calculate unique employees.
