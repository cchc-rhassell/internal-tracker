"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/authz";

function value(formData: FormData, key: string) {
  const raw = formData.get(key);
  return typeof raw === "string" ? raw.trim() : "";
}

function optionalValue(formData: FormData, key: string) {
  const raw = value(formData, key);
  return raw.length ? raw : null;
}

function numberValue(formData: FormData, key: string) {
  return Number(value(formData, key));
}

function dateValue(formData: FormData, key: string) {
  return new Date(`${value(formData, key)}T00:00:00.000Z`);
}

const idSchema = z.string().min(1);
const roleSchema = z.enum(["ADMIN", "EDITOR", "VIEWER"]);

export async function createEmployee(formData: FormData) {
  await requireSession("EDITOR");
  await prisma.employee.create({
    data: {
      name: value(formData, "name"),
      title: value(formData, "title"),
      startDate: dateValue(formData, "startDate"),
      experienceYears: numberValue(formData, "experienceYears"),
      salary: numberValue(formData, "salary"),
      capacityHoursPerWeek: numberValue(formData, "capacityHoursPerWeek"),
      notes: optionalValue(formData, "notes")
    }
  });
  revalidatePath("/admin");
}

export async function updateEmployee(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.employee.update({
    where: { id },
    data: {
      title: value(formData, "title"),
      experienceYears: numberValue(formData, "experienceYears"),
      salary: numberValue(formData, "salary"),
      capacityHoursPerWeek: numberValue(formData, "capacityHoursPerWeek"),
      notes: optionalValue(formData, "notes")
    }
  });
  revalidatePath("/admin");
  revalidatePath("/people");
}

export async function archiveEmployee(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.employee.update({
    where: { id },
    data: { active: false, archivedAt: new Date() }
  });
  revalidatePath("/admin");
}

export async function createProject(formData: FormData) {
  await requireSession("EDITOR");
  await prisma.project.create({
    data: {
      code: value(formData, "code"),
      name: value(formData, "name"),
      po: value(formData, "po"),
      client: value(formData, "client"),
      department: value(formData, "department"),
      ownerId: optionalValue(formData, "ownerId"),
      startDate: dateValue(formData, "startDate"),
      endDate: dateValue(formData, "endDate"),
      budget: numberValue(formData, "budget"),
      expectedWeeklyHours: numberValue(formData, "expectedWeeklyHours"),
      notes: optionalValue(formData, "notes"),
      status: value(formData, "status") || "ACTIVE"
    }
  });
  revalidatePath("/admin");
  revalidatePath("/projects");
}

export async function updateProject(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.project.update({
    where: { id },
    data: {
      ownerId: optionalValue(formData, "ownerId"),
      budget: numberValue(formData, "budget"),
      expectedWeeklyHours: numberValue(formData, "expectedWeeklyHours"),
      status: value(formData, "status") || "ACTIVE",
      notes: optionalValue(formData, "notes")
    }
  });
  revalidatePath("/admin");
  revalidatePath("/projects");
}

export async function archiveProject(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.project.update({
    where: { id },
    data: { active: false, archivedAt: new Date(), status: "ARCHIVED" }
  });
  revalidatePath("/admin");
}

export async function createAssignment(formData: FormData) {
  await requireSession("EDITOR");
  await prisma.assignment.create({
    data: {
      employeeId: value(formData, "employeeId"),
      projectId: value(formData, "projectId"),
      role: value(formData, "role"),
      allocationPercent: numberValue(formData, "allocationPercent"),
      startDate: dateValue(formData, "startDate"),
      endDate: optionalValue(formData, "endDate") ? dateValue(formData, "endDate") : null,
      notes: optionalValue(formData, "notes")
    }
  });
  revalidatePath("/admin");
  revalidatePath("/resources");
}

export async function updateAssignment(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.assignment.update({
    where: { id },
    data: {
      role: value(formData, "role"),
      allocationPercent: numberValue(formData, "allocationPercent"),
      active: value(formData, "active") === "true"
    }
  });
  revalidatePath("/admin");
  revalidatePath("/resources");
}

export async function archiveAssignment(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.assignment.update({
    where: { id },
    data: { active: false, archivedAt: new Date() }
  });
  revalidatePath("/admin");
}

export async function createHourLog(formData: FormData) {
  await requireSession("EDITOR");
  const coordinatorId = optionalValue(formData, "coordinatorId");
  const coordinator = coordinatorId ? await prisma.employee.findUnique({ where: { id: coordinatorId } }) : null;
  await prisma.weeklyHourLog.create({
    data: {
      projectId: value(formData, "projectId"),
      employeeId: value(formData, "employeeId"),
      coordinatorId,
      coordinatorName: coordinator?.name ?? null,
      week: value(formData, "week"),
      workHours: numberValue(formData, "workHours"),
      timeOffHours: numberValue(formData, "timeOffHours")
    }
  });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath("/projects");
  revalidatePath("/people");
}

export async function deleteHourLog(formData: FormData) {
  await requireSession("EDITOR");
  const id = idSchema.parse(value(formData, "id"));
  await prisma.weeklyHourLog.delete({ where: { id } });
  revalidatePath("/admin");
}

export async function createSkill(formData: FormData) {
  await requireSession("EDITOR");
  await prisma.skill.create({
    data: {
      name: value(formData, "name"),
      category: value(formData, "category"),
      description: optionalValue(formData, "description")
    }
  });
  revalidatePath("/admin");
  revalidatePath("/resources");
}

export async function upsertEmployeeSkill(formData: FormData) {
  await requireSession("EDITOR");
  const employeeId = value(formData, "employeeId");
  const skillId = value(formData, "skillId");
  await prisma.employeeSkill.upsert({
    where: { employeeId_skillId: { employeeId, skillId } },
    update: { level: numberValue(formData, "level") },
    create: { employeeId, skillId, level: numberValue(formData, "level") }
  });
  revalidatePath("/admin");
  revalidatePath("/people");
  revalidatePath("/resources");
}

export async function updateUserRole(formData: FormData) {
  await requireSession("ADMIN");
  const id = idSchema.parse(value(formData, "id"));
  const role = roleSchema.parse(value(formData, "role"));
  await prisma.user.update({
    where: { id },
    data: {
      role,
      active: value(formData, "active") === "true"
    }
  });
  revalidatePath("/admin");
}
