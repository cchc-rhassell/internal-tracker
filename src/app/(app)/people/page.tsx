import Link from "next/link";
import { Download } from "lucide-react";
import { BarListChart, DonutChart, TrendChart } from "@/components/charts";
import { Badge, MetricCard, Panel, buttonClass, inputClass } from "@/components/ui";
import { activeAllocation, employeeUtilization, salaryCostForHours, totalWorkHours, weeklyTrend } from "@/lib/calculations";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatNumber, formatPercent, initials } from "@/lib/utils";

export default async function PeoplePage({
  searchParams
}: {
  searchParams: Promise<{ employeeId?: string }>;
}) {
  const params = await searchParams;
  const employees = await prisma.employee.findMany({
    where: { active: true },
    include: {
      assignments: { where: { active: true }, include: { project: true } },
      hourLogs: { include: { project: true }, orderBy: { week: "asc" } },
      skills: { include: { skill: true }, orderBy: { skill: { name: "asc" } } }
    },
    orderBy: { name: "asc" }
  });

  const selected = employees.find((employee) => employee.id === params.employeeId) ?? employees[0];
  const logs = selected?.hourLogs ?? [];
  const hours = totalWorkHours(logs);
  const allocation = activeAllocation(selected?.assignments ?? []);
  const utilization = selected ? employeeUtilization(logs, selected.capacityHoursPerWeek) : 0;
  const salaryCost = selected ? salaryCostForHours(selected.salary, selected.capacityHoursPerWeek, hours) : 0;
  const projectMix = logsByProject(logs);
  const activeProjects = selected?.assignments.length ?? 0;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">People tracker</h1>
          <p className="mt-1 text-sm text-muted">Employee workload, allocation, salary cost, project mix, and skill coverage.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form className="flex items-center gap-2">
            <select className={inputClass} name="employeeId" defaultValue={selected?.id}>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
            <button className={buttonClass} type="submit">
              Load
            </button>
          </form>
          {selected ? (
            <Link className={buttonClass} href={`/api/export?type=person&id=${selected.id}`}>
              <Download className="h-4 w-4" />
              CSV
            </Link>
          ) : null}
        </div>
      </div>

      {selected ? (
        <>
          <Panel>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-lg bg-blue/20 text-lg font-bold text-blue">{initials(selected.name)}</div>
                <div>
                  <h2 className="text-xl font-semibold text-ink">{selected.name}</h2>
                  <p className="text-sm text-muted">
                    {selected.title} / Since {selected.startDate.getUTCFullYear()}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-6 text-right max-sm:w-full max-sm:grid-cols-1 max-sm:text-left">
                <div>
                  <div className="text-xl font-semibold text-blue">{selected.experienceYears} yrs</div>
                  <div className="text-xs text-muted">experience</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-green">{formatCurrency(selected.salary)}</div>
                  <div className="text-xs text-muted">salary</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-amber">{activeProjects}</div>
                  <div className="text-xs text-muted">active projects</div>
                </div>
              </div>
            </div>
          </Panel>

          <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="YTD hours" value={formatNumber(hours, 1)} detail={`across ${projectMix.length} projects`} accent="blue" />
            <MetricCard label="Avg hrs/week" value={formatNumber(hours / Math.max(new Set(logs.map((log) => log.week)).size, 1), 1)} detail={`${formatNumber(selected.capacityHoursPerWeek)}h capacity`} accent="green" />
            <MetricCard label="% allocated" value={formatPercent(allocation)} detail={formatPercent(utilization, 1) + " logged utilization"} accent="amber" />
            <MetricCard label="YTD salary cost" value={formatCurrency(salaryCost)} detail="based on logged hours" accent="cyan" />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <Panel title="Weekly trendline">
              <TrendChart data={weeklyTrend(logs, selected.capacityHoursPerWeek)} />
            </Panel>
            <Panel title="YTD hours by project">
              <BarListChart data={projectMix} />
            </Panel>
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <Panel title="Project cost contribution">
              <DonutChart data={costByProject(logs, selected.salary, selected.capacityHoursPerWeek)} />
            </Panel>
            <Panel title="Bandwidth / allocation">
              <div className="grid gap-4">
                {selected.assignments.map((assignment) => (
                  <div key={assignment.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="text-ink">{assignment.project.name}</span>
                      <span className="text-muted">{formatPercent(assignment.allocationPercent)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-panel-soft">
                      <div className="h-2 rounded-full bg-amber" style={{ width: `${Math.min(100, assignment.allocationPercent)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </section>

          <Panel title="Skills heatmap">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {selected.skills.map((employeeSkill) => (
                <div key={employeeSkill.id} className="rounded-md border border-line bg-panel-soft p-3">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="font-medium text-ink">{employeeSkill.skill.name}</span>
                    <Badge tone={employeeSkill.level >= 4 ? "green" : employeeSkill.level >= 3 ? "blue" : "amber"}>{employeeSkill.level}/5</Badge>
                  </div>
                  <div className="h-2 rounded-full bg-shell">
                    <div className="h-2 rounded-full bg-cyan" style={{ width: `${employeeSkill.level * 20}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </>
      ) : (
        <Panel>
          <p className="text-sm text-muted">No employees available.</p>
        </Panel>
      )}
    </div>
  );
}

function logsByProject(logs: Array<{ project: { name: string }; workHours: number }>) {
  const grouped = new Map<string, number>();
  for (const log of logs) {
    grouped.set(log.project.name, (grouped.get(log.project.name) ?? 0) + log.workHours);
  }
  return [...grouped.entries()]
    .map(([name, value]) => ({ name, value: Number(value.toFixed(1)) }))
    .sort((a, b) => b.value - a.value);
}

function costByProject(logs: Array<{ project: { name: string }; workHours: number }>, salary: number, capacity: number) {
  return logsByProject(logs).map((row) => ({
    name: row.name,
    value: Math.round(salaryCostForHours(salary, capacity, row.value))
  }));
}
