export type HourLogInput = {
  week: string;
  workHours: number;
  timeOffHours?: number | null;
  employeeId?: string;
  projectId?: string;
};

export type ProjectInput = {
  id?: string;
  startDate: Date | string;
  endDate: Date | string;
  budget: number;
  expectedWeeklyHours: number;
};

export type AssignmentInput = {
  id?: string;
  allocationPercent: number;
  active?: boolean;
  employeeId?: string;
  projectId?: string;
  project?: {
    name: string;
  };
};

export type ResourceEmployeeInput = {
  id: string;
  name: string;
  title: string;
  experienceYears: number;
  capacityHoursPerWeek: number;
  assignments: AssignmentInput[];
  skills: Array<{
    level: number;
    skill: {
      name: string;
      category: string;
    };
  }>;
};

export type ResourceMatchCriteria = {
  skillName: string;
  minSkillLevel: number;
  minExperienceYears: number;
  maxAllocationPercent: number;
};

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function parseWeekIndex(week: string) {
  const match = /^(\d{4})-W(\d{2})$/.exec(week);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[1]) * 100 + Number(match[2]);
}

export function sortWeeks<T extends { week: string }>(rows: T[]) {
  return [...rows].sort((a, b) => parseWeekIndex(a.week) - parseWeekIndex(b.week));
}

export function totalWorkHours(logs: HourLogInput[]) {
  return sum(logs.map((log) => log.workHours));
}

export function totalHours(logs: HourLogInput[]) {
  return sum(logs.map((log) => log.workHours + (log.timeOffHours ?? 0)));
}

export function activeAllocation(assignments: AssignmentInput[]) {
  return clamp(
    sum(assignments.filter((assignment) => assignment.active !== false).map((assignment) => assignment.allocationPercent)),
    0,
    200
  );
}

export function averageWeeklyHours(logs: HourLogInput[]) {
  const weeks = new Set(logs.map((log) => log.week));
  if (weeks.size === 0) return 0;
  return totalWorkHours(logs) / weeks.size;
}

export function employeeUtilization(logs: HourLogInput[], capacityHoursPerWeek: number) {
  if (capacityHoursPerWeek <= 0) return 0;
  return clamp((averageWeeklyHours(logs) / capacityHoursPerWeek) * 100, 0, 200);
}

export function salaryCostForHours(salary: number, capacityHoursPerWeek: number, workHours: number) {
  if (capacityHoursPerWeek <= 0) return 0;
  const hourlyRate = salary / 52 / capacityHoursPerWeek;
  return hourlyRate * workHours;
}

export function dateProgress(project: ProjectInput, asOf = new Date()) {
  const start = new Date(project.startDate).getTime();
  const end = new Date(project.endDate).getTime();
  const current = asOf.getTime();
  if (end <= start) return 100;
  return clamp(((current - start) / (end - start)) * 100, 0, 100);
}

export function expectedHoursThroughWeeks(expectedWeeklyHours: number, weekCount: number) {
  return expectedWeeklyHours * Math.max(0, weekCount);
}

export function projectBurnPercent(project: ProjectInput, logs: HourLogInput[]) {
  const weeks = new Set(logs.map((log) => log.week)).size;
  const expected = expectedHoursThroughWeeks(project.expectedWeeklyHours, weeks);
  if (expected <= 0) return 0;
  return (totalWorkHours(logs) / expected) * 100;
}

export function weeklyTrend(logs: HourLogInput[], expectedWeeklyHours?: number) {
  const grouped = new Map<string, number>();
  for (const log of logs) {
    grouped.set(log.week, (grouped.get(log.week) ?? 0) + log.workHours);
  }
  return [...grouped.entries()]
    .map(([week, logged]) => ({
      week,
      logged: Number(logged.toFixed(1)),
      expected: expectedWeeklyHours ?? 0
    }))
    .sort((a, b) => parseWeekIndex(a.week) - parseWeekIndex(b.week));
}

export function cumulativeBurn(logs: HourLogInput[], expectedWeeklyHours: number) {
  let actual = 0;
  let expected = 0;
  return weeklyTrend(logs, expectedWeeklyHours).map((row) => {
    actual += row.logged;
    expected += expectedWeeklyHours;
    return {
      week: row.week,
      actual: Number(actual.toFixed(1)),
      expected: Number(expected.toFixed(1))
    };
  });
}

export function resourceMatches(employees: ResourceEmployeeInput[], criteria: ResourceMatchCriteria) {
  return employees
    .map((employee) => {
      const allocation = activeAllocation(employee.assignments);
      const requiredSkill = employee.skills.find(
        (employeeSkill) => employeeSkill.skill.name.toLowerCase() === criteria.skillName.toLowerCase()
      );
      const pillarAverage = average(
        employee.skills
          .filter((employeeSkill) => employeeSkill.skill.category === "CCHC")
          .map((employeeSkill) => employeeSkill.level)
      );

      if (
        !requiredSkill ||
        requiredSkill.level < criteria.minSkillLevel ||
        employee.experienceYears < criteria.minExperienceYears ||
        allocation > criteria.maxAllocationPercent
      ) {
        return null;
      }

      const skillScore = (requiredSkill.level / 5) * 45;
      const freeCapacityScore = ((criteria.maxAllocationPercent - allocation) / Math.max(criteria.maxAllocationPercent, 1)) * 25;
      const experienceScore = clamp(employee.experienceYears / Math.max(criteria.minExperienceYears + 4, 1), 0, 1) * 20;
      const pillarScore = (pillarAverage / 5) * 10;
      const score = Math.round(clamp(skillScore + freeCapacityScore + experienceScore + pillarScore, 0, 100));

      return {
        employee,
        score,
        allocation,
        freePercent: Math.max(0, 100 - allocation),
        requiredSkillLevel: requiredSkill.level,
        pillarAverage: Number(pillarAverage.toFixed(1))
      };
    })
    .filter((match): match is NonNullable<typeof match> => match !== null)
    .sort((a, b) => b.score - a.score || a.allocation - b.allocation || a.employee.name.localeCompare(b.employee.name));
}

function average(values: number[]) {
  if (values.length === 0) return 0;
  return sum(values) / values.length;
}
