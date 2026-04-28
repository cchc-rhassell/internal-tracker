import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.active) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "hours";
  const id = searchParams.get("id");

  const rows = await exportRows(type, id);
  const csv = toCsv(rows);
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="cchc-${type}-export.csv"`
    }
  });
}

async function exportRows(type: string, id: string | null) {
  if (type === "project" && id) {
    const logs = await prisma.weeklyHourLog.findMany({
      where: { projectId: id },
      include: { project: true, employee: true },
      orderBy: [{ week: "asc" }, { employee: { name: "asc" } }]
    });
    return logs.map((log) => hourLogRow(log));
  }

  if (type === "person" && id) {
    const logs = await prisma.weeklyHourLog.findMany({
      where: { employeeId: id },
      include: { project: true, employee: true },
      orderBy: [{ week: "asc" }, { project: { name: "asc" } }]
    });
    return logs.map((log) => hourLogRow(log));
  }

  if (type === "projects") {
    const projects = await prisma.project.findMany({ include: { owner: true }, orderBy: { name: "asc" } });
    return projects.map((project) => ({
      code: project.code,
      name: project.name,
      po: project.po,
      client: project.client,
      department: project.department,
      owner: project.owner?.name ?? "",
      startDate: project.startDate.toISOString().slice(0, 10),
      endDate: project.endDate.toISOString().slice(0, 10),
      budget: project.budget,
      expectedWeeklyHours: project.expectedWeeklyHours,
      status: project.status,
      active: project.active,
      notes: project.notes ?? ""
    }));
  }

  if (type === "people") {
    const employees = await prisma.employee.findMany({ orderBy: { name: "asc" } });
    return employees.map((employee) => ({
      name: employee.name,
      title: employee.title,
      startDate: employee.startDate.toISOString().slice(0, 10),
      experienceYears: employee.experienceYears,
      salary: employee.salary,
      capacityHoursPerWeek: employee.capacityHoursPerWeek,
      active: employee.active,
      notes: employee.notes ?? ""
    }));
  }

  const logs = await prisma.weeklyHourLog.findMany({
    include: { project: true, employee: true },
    orderBy: [{ week: "asc" }, { project: { name: "asc" } }, { employee: { name: "asc" } }]
  });
  return logs.map((log) => hourLogRow(log));
}

function hourLogRow(log: {
  week: string;
  workHours: number;
  timeOffHours: number;
  coordinatorName: string | null;
  employee: { name: string };
  project: { code: string; name: string; po: string; client: string; department: string };
}) {
  return {
    week: log.week,
    projectCode: log.project.code,
    projectName: log.project.name,
    employee: log.employee.name,
    workHours: log.workHours,
    timeOffHours: log.timeOffHours,
    totalHours: log.workHours + log.timeOffHours,
    coordinator: log.coordinatorName ?? "",
    client: log.project.client,
    po: log.project.po,
    department: log.project.department
  };
}
