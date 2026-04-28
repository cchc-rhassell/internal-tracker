import Link from "next/link";
import { AlertTriangle, ArrowRight, Clock, Users } from "lucide-react";
import { AreaTrendChart, BarListChart, DonutChart, TrendChart } from "@/components/charts";
import { Badge, MetricCard, Panel } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import {
  activeAllocation,
  cumulativeBurn,
  employeeUtilization,
  projectBurnPercent,
  totalWorkHours,
  weeklyTrend
} from "@/lib/calculations";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

export default async function DashboardPage() {
  const [projects, employees] = await Promise.all([
    prisma.project.findMany({
      where: { active: true },
      include: {
        owner: true,
        assignments: true,
        hourLogs: true
      },
      orderBy: { startDate: "asc" }
    }),
    prisma.employee.findMany({
      where: { active: true },
      include: {
        assignments: true,
        hourLogs: true
      },
      orderBy: { name: "asc" }
    })
  ]);

  const allLogs = projects.flatMap((project) => project.hourLogs);
  const totalBudget = projects.reduce((total, project) => total + project.budget, 0);
  const loggedHours = totalWorkHours(allLogs);
  const utilization =
    employees.length === 0
      ? 0
      : employees.reduce((total, employee) => total + employeeUtilization(employee.hourLogs, employee.capacityHoursPerWeek), 0) /
        employees.length;
  const burn =
    projects.length === 0
      ? 0
      : projects.reduce((total, project) => total + projectBurnPercent(project, project.hourLogs), 0) / projects.length;

  const weekly = portfolioWeeklyTrend(projects);
  const cumulative = cumulativeBurn(allLogs, projects.reduce((total, project) => total + project.expectedWeeklyHours, 0));
  const departmentBudget = groupBy(projects, "department", "budget");
  const clientHours = groupLogsByProjectMeta(projects, "client");
  const capacityAlerts = employees
    .map((employee) => ({
      employee,
      allocation: activeAllocation(employee.assignments)
    }))
    .filter((row) => row.allocation >= 85)
    .sort((a, b) => b.allocation - a.allocation)
    .slice(0, 6);

  const referenceDate = dashboardReferenceDate(allLogs);
  const deadlines = projects
    .map((project) => ({
      project,
      days: Math.ceil((project.endDate.getTime() - referenceDate.getTime()) / 86_400_000)
    }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 6);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Portfolio dashboard</h1>
          <p className="mt-1 text-sm text-muted">Live budget, capacity, burn, and delivery signals from connected CCHC project data.</p>
        </div>
        <Link className="text-sm font-semibold text-blue hover:text-cyan" href="/projects">
          Open project tracker <ArrowRight className="inline h-4 w-4" />
        </Link>
      </div>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Active budget" value={formatCurrency(totalBudget)} detail={`${projects.length} active projects`} accent="blue" />
        <MetricCard label="Logged hours" value={formatNumber(loggedHours, 1)} detail="work hours in current data" accent="green" />
        <MetricCard label="Avg utilization" value={formatPercent(utilization)} detail={`${employees.length} active employees`} accent="amber" />
        <MetricCard label="Burn vs expected" value={formatPercent(burn)} detail="average project hour burn" accent="cyan" />
        <MetricCard label="Capacity alerts" value={capacityAlerts.length} detail="employees at or above 85%" accent="amber" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Weekly portfolio hours">
          <TrendChart data={weekly} />
        </Panel>
        <Panel title="Budget by department">
          <DonutChart data={departmentBudget} />
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Cumulative burn">
          <AreaTrendChart data={cumulative} />
        </Panel>
        <Panel title="Client hours">
          <BarListChart data={clientHours} />
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Panel title="Capacity watchlist">
          <div className="grid gap-3">
            {capacityAlerts.map(({ employee, allocation }) => (
              <div key={employee.id} className="flex items-center justify-between gap-4 rounded-md border border-line bg-panel-soft p-3">
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-cyan" />
                  <div>
                    <div className="font-medium text-ink">{employee.name}</div>
                    <div className="text-xs text-muted">{employee.title}</div>
                  </div>
                </div>
                <Badge tone={allocation > 100 ? "amber" : "green"}>{formatPercent(allocation)}</Badge>
              </div>
            ))}
            {capacityAlerts.length === 0 ? <div className="text-sm text-muted">No capacity alerts.</div> : null}
          </div>
        </Panel>
        <Panel title="Deadline monitor">
          <div className="grid gap-3">
            {deadlines.map(({ project, days }) => (
              <div key={project.id} className="flex items-center justify-between gap-4 rounded-md border border-line bg-panel-soft p-3">
                <div className="flex items-center gap-3">
                  {days < 0 ? <AlertTriangle className="h-4 w-4 text-amber" /> : <Clock className="h-4 w-4 text-green" />}
                  <div>
                    <div className="font-medium text-ink">{project.name}</div>
                    <div className="text-xs text-muted">
                      {project.client} / {project.department}
                    </div>
                  </div>
                </div>
                <Badge tone={days < 0 ? "amber" : "blue"}>{days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}</Badge>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function dashboardReferenceDate(logs: Array<{ week: string }>) {
  const latestWeek = logs.map((log) => log.week).sort().at(-1);
  if (!latestWeek) return new Date("2026-04-28T00:00:00.000Z");
  const [yearPart, weekPart] = latestWeek.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);
  return new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
}

function portfolioWeeklyTrend(projects: Array<{ expectedWeeklyHours: number; hourLogs: Array<{ week: string; workHours: number }> }>) {
  const actual = new Map<string, number>();
  const expected = new Map<string, number>();
  for (const project of projects) {
    const projectWeeks = new Set(project.hourLogs.map((log) => log.week));
    for (const week of projectWeeks) {
      expected.set(week, (expected.get(week) ?? 0) + project.expectedWeeklyHours);
    }
    for (const row of weeklyTrend(project.hourLogs, project.expectedWeeklyHours)) {
      actual.set(row.week, (actual.get(row.week) ?? 0) + row.logged);
    }
  }
  return [...new Set([...actual.keys(), ...expected.keys()])]
    .sort()
    .map((week) => ({
      week,
      logged: Number((actual.get(week) ?? 0).toFixed(1)),
      expected: Number((expected.get(week) ?? 0).toFixed(1))
    }));
}

function groupBy<T extends Record<string, unknown>>(rows: T[], labelKey: keyof T, valueKey: keyof T) {
  const grouped = new Map<string, number>();
  for (const row of rows) {
    const label = String(row[labelKey]);
    grouped.set(label, (grouped.get(label) ?? 0) + Number(row[valueKey] ?? 0));
  }
  return [...grouped.entries()].map(([name, value]) => ({ name, value: Number(value.toFixed(1)) }));
}

function groupLogsByProjectMeta(
  projects: Array<{ client: string; department: string; hourLogs: Array<{ workHours: number }> }>,
  key: "client" | "department"
) {
  const grouped = new Map<string, number>();
  for (const project of projects) {
    grouped.set(project[key], (grouped.get(project[key]) ?? 0) + project.hourLogs.reduce((total, log) => total + log.workHours, 0));
  }
  return [...grouped.entries()].map(([name, value]) => ({ name, value: Number(value.toFixed(1)) }));
}
