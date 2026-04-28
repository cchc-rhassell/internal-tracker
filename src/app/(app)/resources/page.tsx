import { Search } from "lucide-react";
import { Badge, Field, Panel, buttonClass, inputClass } from "@/components/ui";
import { activeAllocation, resourceMatches } from "@/lib/calculations";
import { prisma } from "@/lib/prisma";
import { formatPercent, initials } from "@/lib/utils";

export default async function ResourcesPage({
  searchParams
}: {
  searchParams: Promise<{ skill?: string; level?: string; experience?: string; maxAllocation?: string }>;
}) {
  const params = await searchParams;
  const skills = await prisma.skill.findMany({ where: { active: true }, orderBy: [{ category: "asc" }, { name: "asc" }] });
  const skillName = params.skill ?? skills.find((skill) => skill.name === "Python")?.name ?? skills[0]?.name ?? "";
  const minSkillLevel = Number(params.level ?? 3);
  const minExperienceYears = Number(params.experience ?? 3);
  const maxAllocationPercent = Number(params.maxAllocation ?? 75);

  const employees = await prisma.employee.findMany({
    where: { active: true },
    include: {
      assignments: { where: { active: true }, include: { project: true } },
      skills: { include: { skill: true } }
    },
    orderBy: { name: "asc" }
  });

  const matches = resourceMatches(employees, {
    skillName,
    minSkillLevel,
    minExperienceYears,
    maxAllocationPercent
  });

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Resource finder</h1>
        <p className="mt-1 text-sm text-muted">Match candidates to incoming project needs using skills, experience, and capacity.</p>
      </div>

      <Panel title="Search criteria - define your project requirements">
        <form className="grid gap-4 xl:grid-cols-[1.1fr_1fr_1.1fr_1fr_auto]">
          <Field label="Primary skill needed">
            <select className={inputClass} name="skill" defaultValue={skillName}>
              {skills.map((skill) => (
                <option key={skill.id} value={skill.name}>
                  {skill.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Min skill level">
            <input className={inputClass} name="level" type="number" min={1} max={5} defaultValue={minSkillLevel} />
          </Field>
          <Field label="Min experience">
            <input className={inputClass} name="experience" type="number" min={0} max={20} defaultValue={minExperienceYears} />
          </Field>
          <Field label="Max allocation %">
            <input className={inputClass} name="maxAllocation" type="number" min={0} max={100} defaultValue={maxAllocationPercent} />
          </Field>
          <button className={`${buttonClass} self-end`} type="submit">
            <Search className="h-4 w-4" />
            Find
          </button>
        </form>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">Top {matches.length} candidates</h2>
        <div className="text-xs text-muted">
          Skill: {skillName} &gt;= {minSkillLevel} / Experience: {minExperienceYears}+ yrs / Allocation &lt;= {maxAllocationPercent}%
        </div>
      </div>

      <div className="grid gap-3">
        {matches.map((match, index) => (
          <article key={match.employee.id} className="grid gap-4 rounded-lg border border-line bg-panel p-4 shadow-glow xl:grid-cols-[220px_1fr_220px_180px]">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-blue/20 text-sm font-bold text-blue">{initials(match.employee.name)}</div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone={index === 0 ? "amber" : "blue"}>#{index + 1}</Badge>
                  <h3 className="font-semibold text-ink">{match.employee.name}</h3>
                </div>
                <p className="mt-1 text-xs text-muted">{match.employee.title}</p>
                <p className="mt-2 text-sm font-medium text-cyan">{match.employee.experienceYears} yrs experience</p>
              </div>
            </div>
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Current projects</div>
              <div className="flex flex-wrap gap-2">
                {match.employee.assignments.map((assignment) => (
                  <Badge key={assignment.id} tone="muted">
                    {assignment.project?.name ?? "Unassigned project"}
                  </Badge>
                ))}
                {match.employee.assignments.length === 0 ? <span className="text-sm text-muted">No active assignments</span> : null}
              </div>
            </div>
            <div>
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Bandwidth</div>
              <div className="h-2 rounded-full bg-panel-soft">
                <div className="h-2 rounded-full bg-amber" style={{ width: `${Math.min(100, activeAllocation(match.employee.assignments))}%` }} />
              </div>
              <div className="mt-2 text-xs text-muted">
                {formatPercent(match.allocation)} allocated / <span className="text-amber">{formatPercent(match.freePercent)} free</span>
              </div>
            </div>
            <div className="text-right max-xl:text-left">
              <div className="text-3xl font-semibold text-green">{match.score}</div>
              <div className="text-xs text-muted">match score</div>
              <Badge tone={match.score >= 85 ? "green" : match.score >= 70 ? "blue" : "amber"}>
                {match.score >= 85 ? "strong match" : match.score >= 70 ? "qualified" : "review"}
              </Badge>
            </div>
          </article>
        ))}
        {matches.length === 0 ? (
          <Panel>
            <p className="text-sm text-muted">No candidates meet all criteria. Lower the required level, experience, or allocation threshold.</p>
          </Panel>
        ) : null}
      </div>
    </div>
  );
}
