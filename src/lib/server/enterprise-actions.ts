"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog, assertCompanyResource, resolveCompanyForCreate } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";
import type {
  CapaStatus,
  CompetencyLevel,
  ControlledDocStatus,
  EquipmentTicketStatus,
  RiskSeverity,
  ScheduledEntityKind,
} from "@prisma/client";

function revalidateEnterprise() {
  const paths = [
    "/quality",
    "/quality/capa",
    "/quality/audits",
    "/quality/documents",
    "/quality/suppliers",
    "/quality/risks",
    "/schedule",
    "/devices/maintenance",
    "/devices/reservations",
    "/engineers/development",
    "/laboratories/methods",
    "/laboratories/environment",
    "/dashboard",
  ];
  paths.forEach((p) => revalidatePath(p));
}

async function ensureManageAndCompany(formCompanyId?: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Не авторизован");
  if (!canManageCatalog(session.user)) throw new Error("Недостаточно прав");
  const companyId = await resolveCompanyForCreate(session.user, formCompanyId);
  return { session, companyId };
}

/* ——— CAPA ——— */
const capaCreateSchema = z.object({
  companyId: z.string().optional(),
  title: z.string().min(1),
  description: z.string().optional(),
});

export async function createCapaCase(raw: unknown): Promise<ActionResult> {
  try {
    const d = capaCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    await prisma.capaCase.create({
      data: {
        companyId,
        title: d.title.trim(),
        description: d.description?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

const capaStatusSchema = z.object({
  id: z.string(),
  status: z.enum(["OPEN", "INVESTIGATION", "ACTION", "VERIFIED", "CLOSED"]),
});

export async function updateCapaStatus(raw: unknown): Promise<ActionResult> {
  try {
    const d = capaStatusSchema.parse(raw);
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.capaCase.findUnique({ where: { id: d.id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.capaCase.update({
      where: { id: d.id },
      data: {
        status: d.status as CapaStatus,
        closedAt: d.status === "CLOSED" ? new Date() : null,
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteCapaCase(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.capaCase.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.capaCase.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Internal audit ——— */
const auditCreateSchema = z.object({
  companyId: z.string().optional(),
  laboratoryId: z.string().optional(),
  title: z.string().min(1),
  auditDate: z.string().min(1),
  findings: z.string().optional(),
});

export async function createInternalAudit(raw: unknown): Promise<ActionResult> {
  try {
    const d = auditCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    if (d.laboratoryId) {
      const lab = await prisma.laboratory.findUnique({ where: { id: d.laboratoryId } });
      if (!lab || lab.companyId !== companyId) return { ok: false, error: "Лаборатория не найдена" };
    }
    await prisma.internalAudit.create({
      data: {
        companyId,
        laboratoryId: d.laboratoryId?.trim() || null,
        title: d.title.trim(),
        auditDate: new Date(d.auditDate),
        findings: d.findings?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteInternalAudit(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.internalAudit.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.internalAudit.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Scheduled ——— */
const schedCreateSchema = z.object({
  companyId: z.string().optional(),
  title: z.string().min(1),
  dueDate: z.string().min(1),
  eventType: z.string().optional(),
  entityKind: z.enum(["DEVICE", "ENGINEER", "LABORATORY", "DOCUMENT", "OTHER"]).optional(),
  entityId: z.string().optional(),
});

export async function createScheduledEvent(raw: unknown): Promise<ActionResult> {
  try {
    const d = schedCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    await prisma.scheduledEvent.create({
      data: {
        companyId,
        title: d.title.trim(),
        dueDate: new Date(d.dueDate),
        eventType: d.eventType?.trim() ?? "",
        entityKind: (d.entityKind as ScheduledEntityKind) ?? null,
        entityId: d.entityId?.trim() || null,
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function toggleScheduledEvent(id: string, isDone: boolean): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.scheduledEvent.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.scheduledEvent.update({ where: { id }, data: { isDone } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteScheduledEvent(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.scheduledEvent.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.scheduledEvent.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Equipment ticket ——— */
const ticketCreateSchema = z.object({
  companyId: z.string().optional(),
  deviceId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
});

export async function createEquipmentTicket(raw: unknown): Promise<ActionResult> {
  try {
    const d = ticketCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const dev = await prisma.device.findUnique({ where: { id: d.deviceId } });
    if (!dev || dev.companyId !== companyId) return { ok: false, error: "СИ не найдено" };
    await prisma.equipmentTicket.create({
      data: {
        companyId,
        deviceId: d.deviceId,
        title: d.title.trim(),
        description: d.description?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    revalidatePath("/devices");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

const ticketStatusSchema = z.object({
  id: z.string(),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"]),
});

export async function updateEquipmentTicketStatus(raw: unknown): Promise<ActionResult> {
  try {
    const d = ticketStatusSchema.parse(raw);
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.equipmentTicket.findUnique({ where: { id: d.id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.equipmentTicket.update({
      where: { id: d.id },
      data: {
        status: d.status as EquipmentTicketStatus,
        closedAt: d.status === "RESOLVED" || d.status === "CANCELLED" ? new Date() : null,
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteEquipmentTicket(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.equipmentTicket.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.equipmentTicket.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Competency ——— */
const compCreateSchema = z.object({
  companyId: z.string().optional(),
  engineerId: z.string().min(1),
  skillLabel: z.string().min(1),
  level: z.enum(["TRAINED", "AUTHORIZED", "EXPERT"]).optional(),
  validUntil: z.string().optional(),
});

export async function createEngineerCompetency(raw: unknown): Promise<ActionResult> {
  try {
    const d = compCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const eng = await prisma.engineer.findUnique({ where: { id: d.engineerId } });
    if (!eng || eng.companyId !== companyId) return { ok: false, error: "Специалист не найден" };
    await prisma.engineerCompetency.create({
      data: {
        companyId,
        engineerId: d.engineerId,
        skillLabel: d.skillLabel.trim(),
        level: (d.level as CompetencyLevel) ?? "TRAINED",
        validUntil: d.validUntil?.trim() ? new Date(d.validUntil) : null,
      },
    });
    revalidateEnterprise();
    revalidatePath("/engineers");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteEngineerCompetency(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.engineerCompetency.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.engineerCompetency.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Training ——— */
const trainCreateSchema = z.object({
  companyId: z.string().optional(),
  engineerId: z.string().min(1),
  title: z.string().min(1),
  provider: z.string().optional(),
  completedAt: z.string().min(1),
  expiresAt: z.string().optional(),
  certificateUrl: z.string().optional(),
});

export async function createTrainingRecord(raw: unknown): Promise<ActionResult> {
  try {
    const d = trainCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const eng = await prisma.engineer.findUnique({ where: { id: d.engineerId } });
    if (!eng || eng.companyId !== companyId) return { ok: false, error: "Специалист не найден" };
    await prisma.trainingRecord.create({
      data: {
        companyId,
        engineerId: d.engineerId,
        title: d.title.trim(),
        provider: d.provider?.trim() ?? "",
        completedAt: new Date(d.completedAt),
        expiresAt: d.expiresAt?.trim() ? new Date(d.expiresAt) : null,
        certificateUrl: d.certificateUrl?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteTrainingRecord(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.trainingRecord.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.trainingRecord.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Controlled doc ——— */
const docCreateSchema = z.object({
  companyId: z.string().optional(),
  title: z.string().min(1),
  docCode: z.string().optional(),
  version: z.string().optional(),
  status: z.enum(["DRAFT", "EFFECTIVE", "OBSOLETE"]).optional(),
  reviewDue: z.string().optional(),
  fileUrl: z.string().optional(),
});

export async function createControlledDocument(raw: unknown): Promise<ActionResult> {
  try {
    const d = docCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    await prisma.controlledDocument.create({
      data: {
        companyId,
        title: d.title.trim(),
        docCode: d.docCode?.trim() ?? "",
        version: d.version?.trim() || "1.0",
        status: (d.status as ControlledDocStatus) ?? "DRAFT",
        reviewDue: d.reviewDue?.trim() ? new Date(d.reviewDue) : null,
        fileUrl: d.fileUrl?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteControlledDocument(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.controlledDocument.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.controlledDocument.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Supplier ——— */
const supCreateSchema = z.object({
  companyId: z.string().optional(),
  name: z.string().min(1),
  inn: z.string().optional(),
  serviceType: z.string().optional(),
  notes: z.string().optional(),
});

export async function createSupplier(raw: unknown): Promise<ActionResult> {
  try {
    const d = supCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    await prisma.supplier.create({
      data: {
        companyId,
        name: d.name.trim(),
        inn: d.inn?.trim() || null,
        serviceType: d.serviceType?.trim() ?? "",
        notes: d.notes?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteSupplier(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.supplier.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.supplier.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Env log ——— */
const envCreateSchema = z.object({
  companyId: z.string().optional(),
  laboratoryId: z.string().min(1),
  temperature: z.string().optional(),
  humidity: z.string().optional(),
  note: z.string().optional(),
  recordedAt: z.string().optional(),
});

export async function createLabEnvironmentalLog(raw: unknown): Promise<ActionResult> {
  try {
    const d = envCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const lab = await prisma.laboratory.findUnique({ where: { id: d.laboratoryId } });
    if (!lab || lab.companyId !== companyId) return { ok: false, error: "Лаборатория не найдена" };
    await prisma.labEnvironmentalLog.create({
      data: {
        companyId,
        laboratoryId: d.laboratoryId,
        temperature: d.temperature?.trim() ?? "",
        humidity: d.humidity?.trim() ?? "",
        note: d.note?.trim() ?? "",
        recordedAt: d.recordedAt?.trim() ? new Date(d.recordedAt) : new Date(),
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteLabEnvironmentalLog(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.labEnvironmentalLog.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.labEnvironmentalLog.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Reservation ——— */
const resCreateSchema = z.object({
  companyId: z.string().optional(),
  deviceId: z.string().min(1),
  engineerId: z.string().optional(),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  purpose: z.string().optional(),
});

export async function createInstrumentReservation(raw: unknown): Promise<ActionResult> {
  try {
    const d = resCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const dev = await prisma.device.findUnique({ where: { id: d.deviceId } });
    if (!dev || dev.companyId !== companyId) return { ok: false, error: "СИ не найдено" };
    if (d.engineerId) {
      const eng = await prisma.engineer.findUnique({ where: { id: d.engineerId } });
      if (!eng || eng.companyId !== companyId) return { ok: false, error: "Специалист не найден" };
    }
    const start = new Date(d.startAt);
    const end = new Date(d.endAt);
    if (end <= start) return { ok: false, error: "Окончание должно быть позже начала" };
    await prisma.instrumentReservation.create({
      data: {
        companyId,
        deviceId: d.deviceId,
        engineerId: d.engineerId?.trim() || null,
        startAt: start,
        endAt: end,
        purpose: d.purpose?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteInstrumentReservation(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.instrumentReservation.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.instrumentReservation.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Lab method ——— */
const methodCreateSchema = z.object({
  companyId: z.string().optional(),
  laboratoryId: z.string().min(1),
  code: z.string().optional(),
  title: z.string().min(1),
  version: z.string().optional(),
  note: z.string().optional(),
});

export async function createLabMethod(raw: unknown): Promise<ActionResult> {
  try {
    const d = methodCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    const lab = await prisma.laboratory.findUnique({ where: { id: d.laboratoryId } });
    if (!lab || lab.companyId !== companyId) return { ok: false, error: "Лаборатория не найдена" };
    await prisma.labMethod.create({
      data: {
        companyId,
        laboratoryId: d.laboratoryId,
        code: d.code?.trim() ?? "",
        title: d.title.trim(),
        version: d.version?.trim() || "1.0",
        note: d.note?.trim() ?? "",
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteLabMethod(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.labMethod.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.labMethod.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/* ——— Risk ——— */
const riskCreateSchema = z.object({
  companyId: z.string().optional(),
  title: z.string().min(1),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  mitigation: z.string().optional(),
  laboratoryId: z.string().optional(),
  deviceId: z.string().optional(),
  reviewAt: z.string().optional(),
});

export async function createRiskEntry(raw: unknown): Promise<ActionResult> {
  try {
    const d = riskCreateSchema.parse(raw);
    const { companyId } = await ensureManageAndCompany(d.companyId);
    if (d.laboratoryId) {
      const lab = await prisma.laboratory.findUnique({ where: { id: d.laboratoryId } });
      if (!lab || lab.companyId !== companyId) return { ok: false, error: "Лаборатория не найдена" };
    }
    if (d.deviceId) {
      const dev = await prisma.device.findUnique({ where: { id: d.deviceId } });
      if (!dev || dev.companyId !== companyId) return { ok: false, error: "СИ не найдено" };
    }
    await prisma.riskEntry.create({
      data: {
        companyId,
        title: d.title.trim(),
        severity: (d.severity as RiskSeverity) ?? "MEDIUM",
        mitigation: d.mitigation?.trim() ?? "",
        laboratoryId: d.laboratoryId?.trim() || null,
        deviceId: d.deviceId?.trim() || null,
        reviewAt: d.reviewAt?.trim() ? new Date(d.reviewAt) : null,
      },
    });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteRiskEntry(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };
    const row = await prisma.riskEntry.findUnique({ where: { id } });
    if (!row) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, row.companyId);
    await prisma.riskEntry.delete({ where: { id } });
    revalidateEnterprise();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

/** Сводка для хаба «Качество» и панели. */
export async function getEnterpriseOverview() {
  const session = await auth();
  if (!session?.user) return null;
  const where = companyIdFilter(session.user);
  const [
    capaOpen,
    auditsPlanned,
    docsReview,
    risksOpen,
    ticketsOpen,
    eventsDue,
  ] = await Promise.all([
    prisma.capaCase.count({ where: { ...where, status: { not: "CLOSED" } } }),
    prisma.internalAudit.count({ where: { ...where, status: { in: ["PLANNED", "IN_PROGRESS"] } } }),
    prisma.controlledDocument.count({
      where: {
        ...where,
        status: "EFFECTIVE",
        reviewDue: { lte: new Date(Date.now() + 30 * 864e5), not: null },
      },
    }),
    prisma.riskEntry.count({ where: { ...where, NOT: { status: "CLOSED" } } }),
    prisma.equipmentTicket.count({ where: { ...where, status: { in: ["OPEN", "IN_PROGRESS"] } } }),
    prisma.scheduledEvent.count({
      where: { ...where, isDone: false, dueDate: { lte: new Date(Date.now() + 14 * 864e5) } },
    }),
  ]);
  return { capaOpen, auditsPlanned, docsReview, risksOpen, ticketsOpen, eventsDue };
}
