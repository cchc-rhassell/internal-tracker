import Link from "next/link";
import { Download } from "lucide-react";
import { AreaTrendChart, BarListChart, TrendChart } from "@/components/charts";
import { Badge, MetricCard, Panel, buttonClass, inputClass } from "@/components/ui";
import {
  cumulativeBurn,
  dateProgress,
  salaryCostForHours,
  totalWorkHours,
  weeklyTrend
} from "@/lib/calculations";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";

export default async function ProjectsPage({
  searchParams
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const params = await searchParams;
  const projects = await prisma.project.findMany({
    include: {
      owner: true,
      assignments: { include: { employee: true }, where: { active: true } },
      hourLogs: { include: { employee: true }, orderBy: { week: "asc" } }
    },
    orderBy: { name: "asc" }
  });

  const selected = projects.find((project) => project.id === params.projectId) ?? projects[0];
  const projectLogs = selected?.hourLogs ?? [];
  const projectHours = totalWorkHours(projectLogs);
  const expectedHours = new Set(projectLogs.map((log) => log.week)).size * (selected?.expectedWeeklyHours ?? 0);
  const salaryCost = projectLogs.reduce(
    (total, log) => total + salaryCostForHours(log.employee.salary, log.employee.capacityHoursPerWeek, log.workHours),
    0
  );
  const employeeContribution = contribution(projectLogs);
  const teamSize = new Set(projectLogs.map((log) => log.employeeId)).size || selected?.assignments.length || 0;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Project tracker</h1>
          <p className="mt-1 text-sm text-muted">Cost, hours, delivery progress, and burn analysis by project.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form className="flex items-center gap-2">
            <select className={inputClass} name="projectId" defaultValue={selected?.id}>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <button className={buttonClass} type="submit">
              Load
            </button>
          </form>
          {selected ? (
            <Link className={buttonClass} href={`/api/export?type=project&id=${selected.id}`}>
              <Download className="h-4 w-4" />
              CSV
            </Link>
          ) : null}
        </div>
      </div>

      {selected ? (
        <>
          <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard label="Budget" value={formatCurrency(selected.budget)} detail={selected.po} accent="blue" />
            <MetricCard label="% complete" value={formatPercent(dateProgress(selected))} detail={`${dateLabel(selected.startDate)} - ${dateLabel(selected.endDate)}`} accent="green" />
            <MetricCard label="Hours logged" value={formatNumber(projectHours, 1)} detail={`expected ${formatNumber(expectedHours, 1)}`} accent="amber" />
            <MetricCard label="Expected hrs/wk" value={formatNumber(selected.expectedWeeklyHours)} detail="planned weekly burn" accent="cyan" />
            <MetricCard label="Team" value={teamSize} detail={`Owner: ${selected.owner?.name ?? "Unassigned"}`} accent="blue" />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.2fr_0.75fr_0.75fr]">
            <Panel title="Weekly hours trendline">
              <TrendChart data={weeklyTrend(projectLogs, selected.expectedWeeklyHours)} />
            </Panel>
            <Panel title="ROI analysis">
              <div className="grid gap-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.14em] text-muted">Labor cost</div>
                  <div className="mt-1 text-3xl font-semibold text-ink">{formatCurrency(salaryCost)}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.14em] text-muted">Budget remaining after labor</div>
                  <div className="mt-1 text-3xl font-semibold text-green">{formatCurrency(selected.budget - salaryCost)}</div>
                </div>
                <div className="h-2 rounded-full bg-panel-soft">
                  <div className="h-2 rounded-full bg-green" style={{ width: `${Math.min(100, (salaryCost / selected.budget) * 100)}%` }} />
                </div>
                <div className="text-sm text-muted">{formatPercent((salaryCost / selected.budget) * 100, 1)} of budget represented by logged labor cost.</div>
              </div>
            </Panel>
            <Panel title="Project notes">
              <p className="min-h-40 text-sm leading-6 text-ink">{selected.notes ?? "No project notes entered."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone="cyan">{selected.client}</Badge>
                <Badge tone="muted">{selected.department}</Badge>
                <Badge tone={selected.active ? "green" : "amber"}>{selected.status}</Badge>
              </div>
            </Panel>
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <Panel title="Hours by employee">
              <BarListChart data={employeeContribution} />
            </Panel>
            <Panel title="Cumulative burn - actual vs expected">
              <AreaTrendChart data={cumulativeBurn(projectLogs, selected.expectedWeeklyHours)} />
            </Panel>
          </section>

          <Panel title="Team assignments">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs uppercase tracking-[0.14em] text-muted">
                  <tr className="border-b border-line">
                    <th className="py-3">Employee</th>
                    <th>Role</th>
                    <th>Allocation</th>
                    <th>Logged hours</th>
                    <th>Salary cost</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.assignments.map((assignment) => {
                    const logs = projectLogs.filter((log) => log.employeeId === assignment.employeeId);
                    const hours = totalWorkHours(logs);
                    return (
                      <tr key={assignment.id} className="border-b border-line/70">
                        <td className="py-3 font-medium text-ink">{assignment.employee.name}</td>
                        <td className="text-muted">{assignment.role}</td>
                        <td>{formatPercent(assignment.allocationPercent)}</td>
                        <td>{formatNumber(hours, 1)}</td>
                        <td>{formatCurrency(salaryCostForHours(assignment.employee.salary, assignment.employee.capacityHoursPerWeek, hours))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      ) : (
        <Panel>
          <p className="text-sm text-muted">No projects available.</p>
        </Panel>
      )}
    </div>
  );
}

function contribution(logs: Array<{ employee: { name: string }; employeeId: string; workHours: number }>) {
  const grouped = new Map<string, number>();
  for (const log of logs) {
    grouped.set(log.employee.name, (grouped.get(log.employee.name) ?? 0) + log.workHours);
  }
  return [...grouped.entries()]
    .map(([name, value]) => ({ name, value: Number(value.toFixed(1)) }))
    .sort((a, b) => b.value - a.value);
}

function dateLabel(date: Date) {
  return date.toISOString().slice(0, 10);
}
