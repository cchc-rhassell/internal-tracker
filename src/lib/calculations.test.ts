import { describe, expect, it } from "vitest";
import {
  activeAllocation,
  dateProgress,
  employeeUtilization,
  expectedHoursThroughWeeks,
  projectBurnPercent,
  resourceMatches,
  salaryCostForHours,
  weeklyTrend
} from "./calculations";

describe("dashboard calculations", () => {
  const logs = [
    { week: "2024-W01", workHours: 20, timeOffHours: 4 },
    { week: "2024-W02", workHours: 30, timeOffHours: 0 },
    { week: "2024-W02", workHours: 10, timeOffHours: 2 }
  ];

  it("calculates expected hours and burn from weeks with logs", () => {
    expect(expectedHoursThroughWeeks(40, 2)).toBe(80);
    expect(projectBurnPercent({ startDate: "2024-01-01", endDate: "2024-02-01", budget: 1000, expectedWeeklyHours: 40 }, logs)).toBe(75);
  });

  it("calculates employee utilization and salary cost from logged hours", () => {
    expect(employeeUtilization(logs, 40)).toBe(75);
    expect(Math.round(salaryCostForHours(104000, 40, 80))).toBe(4000);
  });

  it("sorts weekly trend rows", () => {
    expect(weeklyTrend(logs, 40)).toEqual([
      { week: "2024-W01", logged: 20, expected: 40 },
      { week: "2024-W02", logged: 40, expected: 40 }
    ]);
  });

  it("calculates date progress with clamping", () => {
    const project = { startDate: "2024-01-01", endDate: "2024-01-31", budget: 1000, expectedWeeklyHours: 40 };
    expect(dateProgress(project, new Date("2023-12-01"))).toBe(0);
    expect(dateProgress(project, new Date("2024-01-16"))).toBe(50);
    expect(dateProgress(project, new Date("2024-02-15"))).toBe(100);
  });

  it("scores resource matches with required gates", () => {
    const employees = [
      {
        id: "1",
        name: "A",
        title: "Analyst",
        experienceYears: 5,
        capacityHoursPerWeek: 40,
        assignments: [{ allocationPercent: 50, active: true }],
        skills: [
          { level: 5, skill: { name: "Python", category: "Technical" } },
          { level: 4, skill: { name: "Pillar 1", category: "CCHC" } }
        ]
      },
      {
        id: "2",
        name: "B",
        title: "Analyst",
        experienceYears: 1,
        capacityHoursPerWeek: 40,
        assignments: [{ allocationPercent: 20, active: true }],
        skills: [{ level: 5, skill: { name: "Python", category: "Technical" } }]
      }
    ];

    const matches = resourceMatches(employees, {
      skillName: "Python",
      minSkillLevel: 3,
      minExperienceYears: 3,
      maxAllocationPercent: 75
    });

    expect(matches).toHaveLength(1);
    expect(matches[0].employee.name).toBe("A");
    expect(matches[0].score).toBeGreaterThan(70);
    expect(activeAllocation(employees[0].assignments)).toBe(50);
  });
});
