import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const projects = [
  ["PRJ-001", "Alpha Analytics", "PO-2024-01", "Acme Corp", "Sales", "Carla Mendes", "2024-01-08", "2024-06-28", 85000, 120, "On track - Q1 data ingestion complete"],
  ["PRJ-002", "Beta Pipeline", "PO-2024-02", "GlobalTech", "Engineering", "James Wu", "2024-02-01", "2024-09-30", 120000, 160, "Phase 2 delayed by 2 weeks; resourcing review needed"],
  ["PRJ-003", "Gamma Dashboard", "PO-2024-03", "RetailCo", "Analytics", "Carla Mendes", "2024-03-15", "2024-07-31", 45000, 80, "Stakeholder sign-off pending on wireframes"],
  ["PRJ-004", "Delta Forecast", "PO-2024-04", "FinServ LLC", "Finance", "James Wu", "2024-04-01", "2024-10-31", 95000, 140, "Model validation in progress"],
  ["PRJ-005", "Epsilon Automation", "PO-2024-05", "ManuCo", "Operations", "Carla Mendes", "2024-05-01", "2024-12-20", 200000, 200, "SOW executed; kickoff scheduled"]
] as const;

const employees = [
  ["Alice Johnson", "Sr. Analyst", "2019-03-15", 5, 92000, "Team lead candidate - strong mentorship skills"],
  ["Brian Lee", "Data Engineer", "2021-07-01", 3, 85000, "Remote - Pacific time zone"],
  ["Carla Mendes", "Project Manager", "2017-11-20", 7, 105000, "Pursuing PMP certification"],
  ["David Kim", "Analyst", "2022-01-10", 2, 72000, null],
  ["Elena Torres", "Sr. Data Scientist", "2018-06-05", 6, 115000, "Pursuing PMP certification"],
  ["Frank Nguyen", "Data Scientist", "2020-09-22", 4, 98000, "SME in financial modeling"],
  ["Grace Patel", "Coordinator", "2023-02-14", 1, 65000, "Bilingual (EN/FR); available for travel"],
  ["Henry Osei", "Sr. Engineer", "2016-04-30", 8, 120000, null],
  ["Isabelle Tremblay", "Analyst", "2022-08-03", 2, 74000, "SME in financial modeling"],
  ["James Wu", "Project Manager", "2019-12-01", 5, 107000, "Bilingual (EN/FR); available for travel"]
] as const;

const skillDefinitions = [
  ["Project Management", "Delivery"],
  ["Python", "Technical"],
  ["SQL", "Technical"],
  ["R", "Technical"],
  ["Pillar 1", "CCHC"],
  ["Pillar 2", "CCHC"],
  ["Pillar 3", "CCHC"]
] as const;

const employeeSkills = [
  ["Alice Johnson", 3, 4, 5, 3, 4, 3, 4],
  ["Brian Lee", 2, 5, 4, 2, 3, 4, 3],
  ["Carla Mendes", 5, 2, 3, 1, 5, 5, 4],
  ["David Kim", 2, 3, 4, 3, 3, 2, 3],
  ["Elena Torres", 3, 5, 4, 4, 4, 4, 5],
  ["Frank Nguyen", 3, 4, 3, 4, 4, 3, 4],
  ["Grace Patel", 4, 2, 3, 1, 4, 4, 3],
  ["Henry Osei", 4, 5, 5, 3, 3, 5, 4],
  ["Isabelle Tremblay", 2, 3, 4, 2, 3, 3, 2],
  ["James Wu", 5, 3, 3, 2, 5, 4, 5]
] as const;

const hourLogs = [
  ["PRJ-001", "Grace Patel", "Henry Osei", "2024-W04", 32, 8],
  ["PRJ-001", "Grace Patel", "Henry Osei", "2024-W03", 34.1, 1.6],
  ["PRJ-001", "James Wu", "Henry Osei", "2024-W05", 30.2, 4.4],
  ["PRJ-001", "Carla Mendes", "Alice Johnson", "2024-W04", 37, 5.5],
  ["PRJ-001", "Carla Mendes", "Alice Johnson", "2024-W03", 30.5, 7.3],
  ["PRJ-001", "Grace Patel", "Alice Johnson", "2024-W02", 30.5, 6.2],
  ["PRJ-001", "Carla Mendes", "Isabelle Tremblay", "2024-W02", 28.4, 3],
  ["PRJ-001", "Carla Mendes", "Isabelle Tremblay", "2024-W05", 33.6, 7.5],
  ["PRJ-001", "Grace Patel", "Isabelle Tremblay", "2024-W08", 34.9, 5.3],
  ["PRJ-001", "Carla Mendes", "Frank Nguyen", "2024-W02", 38, 3.2],
  ["PRJ-001", "James Wu", "Frank Nguyen", "2024-W01", 35, 2.9],
  ["PRJ-001", "Grace Patel", "Frank Nguyen", "2024-W07", 29.1, 7.8],
  ["PRJ-002", "James Wu", "David Kim", "2024-W03", 33.3, 1.7],
  ["PRJ-002", "Grace Patel", "David Kim", "2024-W01", 28.5, 0.8],
  ["PRJ-002", "Carla Mendes", "David Kim", "2024-W05", 38.6, 1.8],
  ["PRJ-002", "Carla Mendes", "Carla Mendes", "2024-W04", 35, 0.4],
  ["PRJ-002", "Grace Patel", "Carla Mendes", "2024-W02", 28.4, 5.9],
  ["PRJ-002", "Carla Mendes", "Carla Mendes", "2024-W03", 32.3, 5.3],
  ["PRJ-002", "Grace Patel", "Henry Osei", "2024-W08", 37.9, 4.6],
  ["PRJ-002", "James Wu", "Henry Osei", "2024-W03", 37.8, 4.2],
  ["PRJ-002", "James Wu", "Henry Osei", "2024-W02", 35.5, 5.8],
  ["PRJ-002", "Carla Mendes", "Frank Nguyen", "2024-W07", 39.4, 3],
  ["PRJ-002", "Carla Mendes", "Frank Nguyen", "2024-W04", 39.2, 2.1],
  ["PRJ-002", "Carla Mendes", "Frank Nguyen", "2024-W01", 40, 6.4],
  ["PRJ-003", "James Wu", "Henry Osei", "2024-W04", 38, 1.4],
  ["PRJ-003", "Carla Mendes", "Henry Osei", "2024-W08", 28.8, 4],
  ["PRJ-003", "Carla Mendes", "Henry Osei", "2024-W02", 33.7, 2.3],
  ["PRJ-003", "Carla Mendes", "Isabelle Tremblay", "2024-W05", 35.9, 0.5],
  ["PRJ-003", "Grace Patel", "Isabelle Tremblay", "2024-W07", 29.8, 5],
  ["PRJ-003", "Grace Patel", "Isabelle Tremblay", "2024-W06", 36.3, 2.5],
  ["PRJ-003", "Grace Patel", "Brian Lee", "2024-W03", 31.8, 6],
  ["PRJ-003", "James Wu", "Brian Lee", "2024-W05", 35.9, 6.6],
  ["PRJ-003", "James Wu", "Brian Lee", "2024-W01", 29.2, 2.8],
  ["PRJ-003", "James Wu", "Grace Patel", "2024-W01", 32.9, 6.4],
  ["PRJ-003", "Carla Mendes", "Grace Patel", "2024-W08", 38, 4.8],
  ["PRJ-003", "James Wu", "Grace Patel", "2024-W07", 32.2, 3.6],
  ["PRJ-004", "James Wu", "Isabelle Tremblay", "2024-W04", 39.7, 7.7],
  ["PRJ-004", "James Wu", "Isabelle Tremblay", "2024-W08", 32.5, 3.6],
  ["PRJ-004", "Carla Mendes", "Isabelle Tremblay", "2024-W03", 38, 4.6],
  ["PRJ-004", "Grace Patel", "Alice Johnson", "2024-W07", 38.8, 8],
  ["PRJ-004", "Grace Patel", "Alice Johnson", "2024-W02", 39.1, 4.8],
  ["PRJ-004", "Carla Mendes", "Alice Johnson", "2024-W08", 37.1, 2],
  ["PRJ-004", "Carla Mendes", "James Wu", "2024-W01", 33.2, 1.6],
  ["PRJ-004", "James Wu", "James Wu", "2024-W02", 35, 7.3],
  ["PRJ-004", "James Wu", "James Wu", "2024-W04", 38.1, 8],
  ["PRJ-004", "James Wu", "Henry Osei", "2024-W01", 28, 6.3],
  ["PRJ-004", "James Wu", "Henry Osei", "2024-W02", 35.6, 2.8],
  ["PRJ-004", "Carla Mendes", "Henry Osei", "2024-W05", 38.4, 2.9],
  ["PRJ-005", "James Wu", "David Kim", "2024-W07", 30.9, 6.5],
  ["PRJ-005", "James Wu", "David Kim", "2024-W01", 28.9, 0.4],
  ["PRJ-005", "Grace Patel", "David Kim", "2024-W03", 34.3, 4.2],
  ["PRJ-005", "Grace Patel", "Brian Lee", "2024-W03", 31.7, 3.4],
  ["PRJ-005", "Carla Mendes", "Brian Lee", "2024-W06", 32.3, 0.1],
  ["PRJ-005", "James Wu", "Brian Lee", "2024-W07", 29.9, 5],
  ["PRJ-005", "James Wu", "Carla Mendes", "2024-W08", 30.9, 2.3],
  ["PRJ-005", "Grace Patel", "Carla Mendes", "2024-W07", 37.5, 7.6],
  ["PRJ-005", "Grace Patel", "Carla Mendes", "2024-W01", 34.7, 5.2],
  ["PRJ-005", "Grace Patel", "Isabelle Tremblay", "2024-W02", 32.7, 0.8],
  ["PRJ-005", "Grace Patel", "Isabelle Tremblay", "2024-W01", 33.5, 7.9],
  ["PRJ-005", "James Wu", "Isabelle Tremblay", "2024-W05", 35.8, 2.6]
] as const;

function date(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function adminEmails() {
  return (process.env.ADMIN_EMAILS ?? "admin@cchc.local")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

async function main() {
  await prisma.employeeSkill.deleteMany();
  await prisma.weeklyHourLog.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.project.deleteMany();
  await prisma.employee.deleteMany();

  const employeeByName = new Map<string, { id: string; title: string; capacityHoursPerWeek: number }>();
  for (const [name, title, startDate, experienceYears, salary, notes] of employees) {
    const employee = await prisma.employee.create({
      data: {
        name,
        title,
        startDate: date(startDate),
        experienceYears,
        salary,
        capacityHoursPerWeek: 40,
        notes
      }
    });
    employeeByName.set(name, employee);
  }

  const projectByCode = new Map<string, { id: string; startDate: Date; endDate: Date }>();
  for (const [code, name, po, client, department, ownerName, startDate, endDate, budget, expectedWeeklyHours, notes] of projects) {
    const owner = employeeByName.get(ownerName);
    const project = await prisma.project.create({
      data: {
        code,
        name,
        po,
        client,
        department,
        ownerId: owner?.id,
        startDate: date(startDate),
        endDate: date(endDate),
        budget,
        expectedWeeklyHours,
        notes
      }
    });
    projectByCode.set(code, project);
  }

  const skills: Array<{ id: string }> = [];
  for (const [name, category] of skillDefinitions) {
    skills.push(await prisma.skill.create({ data: { name, category } }));
  }

  for (const [employeeName, ...levels] of employeeSkills) {
    const employee = employeeByName.get(employeeName);
    if (!employee) continue;
    await Promise.all(
      levels.map((level, index) =>
        prisma.employeeSkill.create({
          data: {
            employeeId: employee.id,
            skillId: skills[index].id,
            level
          }
        })
      )
    );
  }

  const groupedAssignmentHours = new Map<string, number>();
  for (const [projectCode, coordinatorName, employeeName, week, workHours, timeOffHours] of hourLogs) {
    const project = projectByCode.get(projectCode);
    const employee = employeeByName.get(employeeName);
    const coordinator = employeeByName.get(coordinatorName);
    if (!project || !employee) continue;

    await prisma.weeklyHourLog.create({
      data: {
        projectId: project.id,
        employeeId: employee.id,
        coordinatorId: coordinator?.id,
        coordinatorName,
        week,
        workHours,
        timeOffHours
      }
    });

    const key = `${projectCode}:${employeeName}`;
    groupedAssignmentHours.set(key, (groupedAssignmentHours.get(key) ?? 0) + workHours);
  }

  for (const [key, hours] of groupedAssignmentHours) {
    const [projectCode, employeeName] = key.split(":");
    const project = projectByCode.get(projectCode);
    const employee = employeeByName.get(employeeName);
    if (!project || !employee) continue;
    const averageWeeklyHours = hours / 8;
    const allocationPercent = Math.min(100, Math.max(10, Math.round((averageWeeklyHours / employee.capacityHoursPerWeek) * 100)));
    await prisma.assignment.create({
      data: {
        projectId: project.id,
        employeeId: employee.id,
        role: employee.title,
        allocationPercent,
        startDate: project.startDate,
        endDate: project.endDate
      }
    });
  }

  for (const email of adminEmails()) {
    await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN", active: true },
      create: {
        email,
        name: email.split("@")[0],
        role: "ADMIN",
        active: true
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
