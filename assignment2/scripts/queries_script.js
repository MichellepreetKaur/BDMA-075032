const emp = db.getSiblingDB("sample_mflix")
              .getCollection("cleaned_employees");

function showAnalysis(title, pipeline) {
    print("\n");
    print("==================================================");
    print(title);
    print("==================================================");

    const result = emp.aggregate(pipeline).toArray();
    printjson(result);

// ======================================================
// QUERY 1: OVERALL EMPLOYEE ATTRITION
// ======================================================

showAnalysis("QUERY 1: OVERALL EMPLOYEE ATTRITION", [
    {
        $group: {
            _id: "$Attrition",
            employees: { $sum: 1 }
        }
    },
    {
        $group: {
            _id: null,
            totalEmployees: { $sum: "$employees" },
            categories: {
                $push: {
                    attritionStatus: "$_id",
                    employeeCount: "$employees"
                }
            }
        }
    },
    { $unwind: "$categories" },
    {
        $project: {
            _id: 0,
            attritionStatus: "$categories.attritionStatus",
            totalEmployees: 1,
            employees: "$categories.employeeCount",
            percentage: {
                $round: [
                    {
                        $multiply: [
                            { $divide: ["$categories.employeeCount", "$totalEmployees"] },
                            100
                        ]
                    },
                    2
                ]
            }
        }
    }
]);


// ======================================================
// QUERY 2: JOB SATISFACTION VS ATTRITION
// ======================================================

showAnalysis("QUERY 2: JOB SATISFACTION VS ATTRITION", [
    {
        $group: {
            _id: "$JobSatisfaction",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            jobSatisfactionLevel: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { jobSatisfactionLevel: 1 } }
]);


// ======================================================
// QUERY 3: WORK ENVIRONMENT SATISFACTION VS ATTRITION
// ======================================================

showAnalysis("QUERY 3: WORK ENVIRONMENT SATISFACTION VS ATTRITION", [
    {
        $group: {
            _id: "$EnvironmentSatisfaction",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            environmentSatisfactionLevel: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { environmentSatisfactionLevel: 1 } }
]);


// ======================================================
// QUERY 4: RELATIONSHIP SATISFACTION VS ATTRITION
// ======================================================

showAnalysis("QUERY 4: RELATIONSHIP SATISFACTION VS ATTRITION", [
    {
        $group: {
            _id: "$RelationshipSatisfaction",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            relationshipSatisfactionLevel: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { relationshipSatisfactionLevel: 1 } }
]);


// ======================================================
// QUERY 5: WORK-LIFE BALANCE VS ATTRITION
// ======================================================

showAnalysis("QUERY 5: WORK-LIFE BALANCE VS ATTRITION", [
    {
        $group: {
            _id: "$WorkLifeBalance",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            workLifeBalanceLevel: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { workLifeBalanceLevel: 1 } }
]);


// ======================================================
// QUERY 6: JOB INVOLVEMENT VS ATTRITION
// ======================================================

showAnalysis("QUERY 6: JOB INVOLVEMENT VS ATTRITION", [
    {
        $group: {
            _id: "$JobInvolvement",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            jobInvolvementLevel: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { jobInvolvementLevel: 1 } }
]);


// ======================================================
// QUERY 7: COMBINED SATISFACTION COMPARISON
// ======================================================

showAnalysis("QUERY 7: SATISFACTION COMPARISON - STAYED VS LEFT", [
    {
        $group: {
            _id: "$Attrition",
            totalEmployees: { $sum: 1 },
            avgJobSatisfaction: { $avg: "$JobSatisfaction" },
            avgEnvironmentSatisfaction: { $avg: "$EnvironmentSatisfaction" },
            avgRelationshipSatisfaction: { $avg: "$RelationshipSatisfaction" },
            avgWorkLifeBalance: { $avg: "$WorkLifeBalance" },
            avgJobInvolvement: { $avg: "$JobInvolvement" }
        }
    },
    {
        $project: {
            _id: 0,
            attritionStatus: "$_id",
            totalEmployees: 1,
            avgJobSatisfaction: { $round: ["$avgJobSatisfaction", 2] },
            avgEnvironmentSatisfaction: { $round: ["$avgEnvironmentSatisfaction", 2] },
            avgRelationshipSatisfaction: { $round: ["$avgRelationshipSatisfaction", 2] },
            avgWorkLifeBalance: { $round: ["$avgWorkLifeBalance", 2] },
            avgJobInvolvement: { $round: ["$avgJobInvolvement", 2] }
        }
    },
    { $sort: { attritionStatus: 1 } }
]);


// ======================================================
// QUERY 8: DEPARTMENT-WISE ATTRITION AND SATISFACTION
// ======================================================

showAnalysis("QUERY 8: DEPARTMENT-WISE ATTRITION AND SATISFACTION", [
    {
        $group: {
            _id: "$Department",
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            },
            avgJobSatisfaction: { $avg: "$JobSatisfaction" },
            avgEnvironmentSatisfaction: { $avg: "$EnvironmentSatisfaction" }
        }
    },
    {
        $project: {
            _id: 0,
            department: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            },
            avgJobSatisfaction: { $round: ["$avgJobSatisfaction", 2] },
            avgEnvironmentSatisfaction: { $round: ["$avgEnvironmentSatisfaction", 2] }
        }
    },
    { $sort: { attritionRate: -1 } }
]);


// ======================================================
// QUERY 9: OVERTIME AND JOB SATISFACTION VS ATTRITION
// ======================================================

showAnalysis("QUERY 9: OVERTIME AND JOB SATISFACTION VS ATTRITION", [
    {
        $group: {
            _id: {
                overtimeStatus: "$OverTime",
                jobSatisfactionLevel: "$JobSatisfaction"
            },
            totalEmployees: { $sum: 1 },
            employeesLeft: {
                $sum: {
                    $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                }
            }
        }
    },
    {
        $project: {
            _id: 0,
            overtimeStatus: "$_id.overtimeStatus",
            jobSatisfactionLevel: "$_id.jobSatisfactionLevel",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            }
        }
    },
    { $sort: { overtimeStatus: 1, jobSatisfactionLevel: 1 } }
]);


// ======================================================
// QUERY 10: YEARS SINCE LAST PROMOTION VS ATTRITION
// ======================================================

showAnalysis("QUERY 10: PROMOTION HISTORY VS ATTRITION", [
    {
        $bucket: {
            groupBy: "$YearsSinceLastPromotion",
            boundaries: [0, 2, 5, 10, 16],
            default: "16+",
            output: {
                totalEmployees: { $sum: 1 },
                employeesLeft: {
                    $sum: {
                        $cond: [{ $eq: ["$Attrition", "Yes"] }, 1, 0]
                    }
                },
                avgJobSatisfaction: { $avg: "$JobSatisfaction" }
            }
        }
    },
    {
        $project: {
            _id: 0,
            promotionInterval: "$_id",
            totalEmployees: 1,
            employeesLeft: 1,
            attritionRate: {
                $round: [
                    { $multiply: [{ $divide: ["$employeesLeft", "$totalEmployees"] }, 100] },
                    2
                ]
            },
            avgJobSatisfaction: { $round: ["$avgJobSatisfaction", 2] }
        }
    }
]);


// ======================================================
// FINAL COMPLETION MESSAGE
// ======================================================

print("\n");
print("==============================================");
print("ALL 10 BUSINESS ANALYSES COMPLETED SUCCESSFULLY");
print("==============================================");


const emp = db.getSiblingDB("sample_mflix")
              .getCollection("cleaned_employees");

function showCombinedAnalysis(title, pipeline) {
    print("\n");
    print("==================================================");
    print(title);
    print("==================================================");

    printjson(emp.aggregate(pipeline).toArray());
}


// ======================================================
// QUERY 11: EMPLOYEE DISENGAGEMENT
// Low Job Satisfaction + Low Job Involvement
// ======================================================

showCombinedAnalysis(
    "QUERY 11: EMPLOYEE DISENGAGEMENT",
    [
        {
            $project: {
                Attrition: 1,
                JobSatisfaction: 1,
                JobInvolvement: 1,
                employeeGroup: {
                    $cond: [
                        {
                            $and: [
                                { $lte: ["$JobSatisfaction", 2] },
                                { $lte: ["$JobInvolvement", 2] }
                            ]
                        },
                        "Low Satisfaction AND Low Involvement",
                        "Other Employees"
                    ]
                }
            }
        },
        {
            $group: {
                _id: "$employeeGroup",
                totalEmployees: { $sum: 1 },
                employeesLeft: {
                    $sum: {
                        $cond: [
                            { $eq: ["$Attrition", "Yes"] },
                            1, 0
                        ]
                    }
                },
                avgJobSatisfaction: {
                    $avg: "$JobSatisfaction"
                },
                avgJobInvolvement: {
                    $avg: "$JobInvolvement"
                }
            }
        },
        {
            $project: {
                _id: 0,
                employeeGroup: "$_id",
                totalEmployees: 1,
                employeesLeft: 1,
                attritionRate: {
                    $round: [
                        {
                            $multiply: [
                                { $divide: ["$employeesLeft", "$totalEmployees"] },
                                100
                            ]
                        },
                        2
                    ]
                },
                avgJobSatisfaction: {
                    $round: ["$avgJobSatisfaction", 2]
                },
                avgJobInvolvement: {
                    $round: ["$avgJobInvolvement", 2]
                }
            }
        },
        { $sort: { attritionRate: -1 } }
    ]
);


// ======================================================
// QUERY 12: WORK PRESSURE AND EMPLOYEE WELL-BEING
// Overtime + Poor Work-Life Balance
// ======================================================

showCombinedAnalysis(
    "QUERY 12: WORK PRESSURE AND EMPLOYEE WELL-BEING",
    [
        {
            $project: {
                Attrition: 1,
                OverTime: 1,
                WorkLifeBalance: 1,
                employeeGroup: {
                    $cond: [
                        {
                            $and: [
                                { $eq: ["$OverTime", "Yes"] },
                                { $lte: ["$WorkLifeBalance", 2] }
                            ]
                        },
                        "Overtime AND Poor Work-Life Balance",
                        "Other Employees"
                    ]
                }
            }
        },
        {
            $group: {
                _id: "$employeeGroup",
                totalEmployees: { $sum: 1 },
                employeesLeft: {
                    $sum: {
                        $cond: [
                            { $eq: ["$Attrition", "Yes"] },
                            1, 0
                        ]
                    }
                },
                avgWorkLifeBalance: {
                    $avg: "$WorkLifeBalance"
                }
            }
        },
        {
            $project: {
                _id: 0,
                employeeGroup: "$_id",
                totalEmployees: 1,
                employeesLeft: 1,
                attritionRate: {
                    $round: [
                        {
                            $multiply: [
                                { $divide: ["$employeesLeft", "$totalEmployees"] },
                                100
                            ]
                        },
                        2
                    ]
                },
                avgWorkLifeBalance: {
                    $round: ["$avgWorkLifeBalance", 2]
                }
            }
        },
        { $sort: { attritionRate: -1 } }
    ]
);


// ======================================================
// QUERY 13: UNSATISFACTORY WORKPLACE EXPERIENCE
// Low Environment Satisfaction + Low Relationship Satisfaction
// ======================================================

showCombinedAnalysis(
    "QUERY 13: UNSATISFACTORY WORKPLACE EXPERIENCE",
    [
        {
            $project: {
                Attrition: 1,
                EnvironmentSatisfaction: 1,
                RelationshipSatisfaction: 1,
                employeeGroup: {
                    $cond: [
                        {
                            $and: [
                                { $lte: ["$EnvironmentSatisfaction", 2] },
                                { $lte: ["$RelationshipSatisfaction", 2] }
                            ]
                        },
                        "Low Environment AND Relationship Satisfaction",
                        "Other Employees"
                    ]
                }
            }
        },
        {
            $group: {
                _id: "$employeeGroup",
                totalEmployees: { $sum: 1 },
                employeesLeft: {
                    $sum: {
                        $cond: [
                            { $eq: ["$Attrition", "Yes"] },
                            1, 0
                        ]
                    }
                },
                avgEnvironmentSatisfaction: {
                    $avg: "$EnvironmentSatisfaction"
                },
                avgRelationshipSatisfaction: {
                    $avg: "$RelationshipSatisfaction"
                }
            }
        },
        {
            $project: {
                _id: 0,
                employeeGroup: "$_id",
                totalEmployees: 1,
                employeesLeft: 1,
                attritionRate: {
                    $round: [
                        {
                            $multiply: [
                                { $divide: ["$employeesLeft", "$totalEmployees"] },
                                100
                            ]
                        },
                        2
                    ]
                },
                avgEnvironmentSatisfaction: {
                    $round: ["$avgEnvironmentSatisfaction", 2]
                },
                avgRelationshipSatisfaction: {
                    $round: ["$avgRelationshipSatisfaction", 2]
                }
            }
        },
        { $sort: { attritionRate: -1 } }
    ]
);


print("\n==============================================");
print("ALL THREE COMBINED ANALYSES COMPLETED");
print("==============================================");

