import { Archive, Save, Trash2 } from "lucide-react";
import { Field, Panel, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";
import { canAdmin, requireSession } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import {
  archiveAssignment,
  archiveEmployee,
  archiveProject,
  createAssignment,
  createEmployee,
  createHourLog,
  createProject,
  createSkill,
  deleteHourLog,
  updateAssignment,
  updateEmployee,
  updateProject,
  updateUserRole,
  upsertEmployeeSkill
} from "./actions";

export default async function AdminPage() {
  const session = await requireSession("EDITOR");
  const [employees, projects, assignments, hourLogs, skills, users] = await Promise.all([
    prisma.employee.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.project.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.assignment.findMany({
      include: { employee: true, project: true },
      orderBy: [{ active: "desc" }, { updatedAt: "desc" }],
      take: 30
    }),
    prisma.weeklyHourLog.findMany({
      include: { employee: true, project: true },
      orderBy: { updatedAt: "desc" },
      take: 25
    }),
    prisma.skill.findMany({ where: { active: true }, orderBy: [{ category: "asc" }, { name: "asc" }] }),
    prisma.user.findMany({ orderBy: { email: "asc" } })
  ]);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Admin</h1>
        <p className="mt-1 text-sm text-muted">Manage employees, projects, assignments, weekly hours, skills, and access roles.</p>
      </div>

      <Panel title="Employees">
        <form action={createEmployee} className="mb-6 grid gap-3 lg:grid-cols-4">
          <Field label="Name">
            <input className={inputClass} name="name" required />
          </Field>
          <Field label="Title">
            <input className={inputClass} name="title" required />
          </Field>
          <Field label="Start date">
            <input className={inputClass} name="startDate" type="date" required />
          </Field>
          <Field label="Experience years">
            <input className={inputClass} name="experienceYears" type="number" min={0} required />
          </Field>
          <Field label="Salary">
            <input className={inputClass} name="salary" type="number" min={0} required />
          </Field>
          <Field label="Capacity hrs/wk">
            <input className={inputClass} name="capacityHoursPerWeek" type="number" min={1} defaultValue={40} required />
          </Field>
          <Field label="Notes">
            <input className={inputClass} name="notes" />
          </Field>
          <button className={`${buttonClass} self-end`} type="submit">
            Add employee
          </button>
        </form>
        <div className="grid gap-3">
          {employees.slice(0, 8).map((employee) => (
            <div key={employee.id} className="grid gap-2 rounded-md border border-line bg-panel-soft p-3 xl:grid-cols-[1.2fr_1fr_0.7fr_0.7fr_0.8fr_1.5fr_auto_auto]">
              <form action={updateEmployee} className="contents">
                <input type="hidden" name="id" value={employee.id} />
                <div className="py-2 font-medium text-ink">{employee.name}</div>
                <input className={inputClass} name="title" defaultValue={employee.title} />
                <input className={inputClass} name="experienceYears" type="number" min={0} defaultValue={employee.experienceYears} />
                <input className={inputClass} name="salary" type="number" min={0} defaultValue={employee.salary} />
                <input className={inputClass} name="capacityHoursPerWeek" type="number" min={1} defaultValue={employee.capacityHoursPerWeek} />
                <input className={inputClass} name="notes" defaultValue={employee.notes ?? ""} />
                <button className={secondaryButtonClass} type="submit">
                  <Save className="h-4 w-4" />
                </button>
              </form>
              <ArchiveButton action={archiveEmployee} id={employee.id} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Projects">
        <form action={createProject} className="mb-6 grid gap-3 lg:grid-cols-4">
          <Field label="Code">
            <input className={inputClass} name="code" placeholder="PRJ-006" required />
          </Field>
          <Field label="Name">
            <input className={inputClass} name="name" required />
          </Field>
          <Field label="PO">
            <input className={inputClass} name="po" required />
          </Field>
          <Field label="Client">
            <input className={inputClass} name="client" required />
          </Field>
          <Field label="Department">
            <input className={inputClass} name="department" required />
          </Field>
          <Field label="Owner">
            <select className={inputClass} name="ownerId" defaultValue="">
              <option value="">Unassigned</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Start">
            <input className={inputClass} name="startDate" type="date" required />
          </Field>
          <Field label="End">
            <input className={inputClass} name="endDate" type="date" required />
          </Field>
          <Field label="Budget">
            <input className={inputClass} name="budget" type="number" min={0} required />
          </Field>
          <Field label="Expected hrs/wk">
            <input className={inputClass} name="expectedWeeklyHours" type="number" min={0} required />
          </Field>
          <Field label="Status">
            <select className={inputClass} name="status" defaultValue="ACTIVE">
              <option>ACTIVE</option>
              <option>AT_RISK</option>
              <option>COMPLETE</option>
            </select>
          </Field>
          <Field label="Notes">
            <input className={inputClass} name="notes" />
          </Field>
          <button className={`${buttonClass} lg:col-span-4`} type="submit">
            Add project
          </button>
        </form>
        <div className="grid gap-3">
          {projects.map((project) => (
            <div key={project.id} className="grid gap-2 rounded-md border border-line bg-panel-soft p-3 xl:grid-cols-[1.2fr_1fr_0.8fr_0.8fr_0.8fr_1.4fr_auto_auto]">
              <form action={updateProject} className="contents">
                <input type="hidden" name="id" value={project.id} />
                <div className="py-2 font-medium text-ink">{project.name}</div>
                <select className={inputClass} name="ownerId" defaultValue={project.ownerId ?? ""}>
                  <option value="">Unassigned</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                    </option>
                  ))}
                </select>
                <input className={inputClass} name="budget" type="number" min={0} defaultValue={project.budget} />
                <input className={inputClass} name="expectedWeeklyHours" type="number" min={0} defaultValue={project.expectedWeeklyHours} />
                <select className={inputClass} name="status" defaultValue={project.status}>
                  <option>ACTIVE</option>
                  <option>AT_RISK</option>
                  <option>COMPLETE</option>
                  <option>ARCHIVED</option>
                </select>
                <input className={inputClass} name="notes" defaultValue={project.notes ?? ""} />
                <button className={secondaryButtonClass} type="submit">
                  <Save className="h-4 w-4" />
                </button>
              </form>
              <ArchiveButton action={archiveProject} id={project.id} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Assignments">
        <form action={createAssignment} className="mb-6 grid gap-3 lg:grid-cols-4">
          <Field label="Employee">
            <select className={inputClass} name="employeeId" required>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Project">
            <select className={inputClass} name="projectId" required>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Role">
            <input className={inputClass} name="role" required />
          </Field>
          <Field label="Allocation %">
            <input className={inputClass} name="allocationPercent" type="number" min={0} max={150} required />
          </Field>
          <Field label="Start">
            <input className={inputClass} name="startDate" type="date" required />
          </Field>
          <Field label="End">
            <input className={inputClass} name="endDate" type="date" />
          </Field>
          <Field label="Notes">
            <input className={inputClass} name="notes" />
          </Field>
          <button className={`${buttonClass} self-end`} type="submit">
            Add assignment
          </button>
        </form>
        <div className="grid gap-3">
          {assignments.slice(0, 12).map((assignment) => (
            <div key={assignment.id} className="grid gap-2 rounded-md border border-line bg-panel-soft p-3 xl:grid-cols-[1fr_1fr_1fr_0.7fr_0.8fr_auto_auto]">
              <form action={updateAssignment} className="contents">
                <input type="hidden" name="id" value={assignment.id} />
                <div className="py-2 text-ink">{assignment.employee.name}</div>
                <div className="py-2 text-muted">{assignment.project.name}</div>
                <input className={inputClass} name="role" defaultValue={assignment.role} />
                <input className={inputClass} name="allocationPercent" type="number" min={0} max={150} defaultValue={assignment.allocationPercent} />
                <select className={inputClass} name="active" defaultValue={String(assignment.active)}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
                <button className={secondaryButtonClass} type="submit">
                  <Save className="h-4 w-4" />
                </button>
              </form>
              <ArchiveButton action={archiveAssignment} id={assignment.id} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Weekly hours">
        <form action={createHourLog} className="mb-6 grid gap-3 lg:grid-cols-4">
          <Field label="Project">
            <select className={inputClass} name="projectId" required>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Employee">
            <select className={inputClass} name="employeeId" required>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Coordinator">
            <select className={inputClass} name="coordinatorId" defaultValue="">
              <option value="">None</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Week">
            <input className={inputClass} name="week" placeholder="2026-W18" pattern="\d{4}-W\d{2}" required />
          </Field>
          <Field label="Work hours">
            <input className={inputClass} name="workHours" type="number" step="0.1" min={0} required />
          </Field>
          <Field label="Time off hours">
            <input className={inputClass} name="timeOffHours" type="number" step="0.1" min={0} defaultValue={0} required />
          </Field>
          <button className={`${buttonClass} self-end lg:col-span-2`} type="submit">
            Add hour log
          </button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-muted">
              <tr className="border-b border-line">
                <th className="py-3">Week</th>
                <th>Project</th>
                <th>Employee</th>
                <th>Work</th>
                <th>Time off</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {hourLogs.map((log) => (
                <tr key={log.id} className="border-b border-line/70">
                  <td className="py-3 text-ink">{log.week}</td>
                  <td className="text-muted">{log.project.name}</td>
                  <td>{log.employee.name}</td>
                  <td>{log.workHours}</td>
                  <td>{log.timeOffHours}</td>
                  <td className="text-right">
                    <form action={deleteHourLog}>
                      <input type="hidden" name="id" value={log.id} />
                      <button className={secondaryButtonClass} type="submit" title="Delete hour log">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Skills">
        <div className="grid gap-6 xl:grid-cols-2">
          <form action={createSkill} className="grid gap-3">
            <Field label="Skill name">
              <input className={inputClass} name="name" required />
            </Field>
            <Field label="Category">
              <input className={inputClass} name="category" defaultValue="Technical" required />
            </Field>
            <Field label="Description">
              <input className={inputClass} name="description" />
            </Field>
            <button className={buttonClass} type="submit">
              Add skill
            </button>
          </form>
          <form action={upsertEmployeeSkill} className="grid gap-3">
            <Field label="Employee">
              <select className={inputClass} name="employeeId">
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Skill">
              <select className={inputClass} name="skillId">
                {skills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Level">
              <input className={inputClass} name="level" type="number" min={1} max={5} defaultValue={3} />
            </Field>
            <button className={buttonClass} type="submit">
              Save employee skill
            </button>
          </form>
        </div>
      </Panel>

      {canAdmin(session.user.role) ? (
        <Panel title="User roles">
          <div className="grid gap-3">
            {users.map((user) => (
              <form key={user.id} action={updateUserRole} className="grid gap-2 rounded-md border border-line bg-panel-soft p-3 md:grid-cols-[1fr_160px_140px_auto]">
                <input type="hidden" name="id" value={user.id} />
                <div className="py-2 text-ink">{user.email}</div>
                <select className={inputClass} name="role" defaultValue={user.role}>
                  <option value="ADMIN">Admin</option>
                  <option value="EDITOR">Editor</option>
                  <option value="VIEWER">Viewer</option>
                </select>
                <select className={inputClass} name="active" defaultValue={String(user.active)}>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
                <button className={secondaryButtonClass} type="submit">
                  <Save className="h-4 w-4" />
                </button>
              </form>
            ))}
          </div>
        </Panel>
      ) : null}
    </div>
  );
}

function ArchiveButton({ action, id }: { action: (formData: FormData) => Promise<void>; id: string }) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button className={secondaryButtonClass} type="submit" title="Archive">
        <Archive className="h-4 w-4" />
      </button>
    </form>
  );
}
