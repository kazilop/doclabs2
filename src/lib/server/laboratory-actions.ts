"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { inferPassportProfile } from "@/lib/laboratory-passport-profile";
import {
  laboratoryFormSchema,
  laboratoryPassportFormSchema,
  type LaboratoryPassportFormValues,
} from "@/lib/validators/catalog";
import { canManageCatalog, resolveCompanyForCreate, assertCompanyResource } from "@/lib/server/guard";
import { isLaboratoryTypeEnabled } from "@/lib/laboratory-type-policy";

export type ActionResult = { ok: true } | { ok: false; error: string };

function toOptionalDate(value: string | undefined): Date | null {
  if (!value?.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function passportPayload(data: LaboratoryPassportFormValues) {
  return {
    passportProfile: data.passportProfile ?? inferPassportProfile(data.type),
    customTypeName: data.customTypeName?.trim() || null,
    location: data.location?.trim() || null,
    labCode: data.labCode?.trim() || null,
    departmentName: data.departmentName?.trim() || null,
    headName: data.headName?.trim() || null,
    headPosition: data.headPosition?.trim() || null,
    responsibleName: data.responsibleName?.trim() || null,
    responsiblePosition: data.responsiblePosition?.trim() || null,
    createdBasis: data.createdBasis?.trim() || null,
    scopeDescription: data.scopeDescription?.trim() || null,
    methodsAndStandards: data.methodsAndStandards?.trim() || null,
    roomsSummary: data.roomsSummary?.trim() || null,
    environmentConditions: data.environmentConditions?.trim() || null,
    equipmentNotes: data.equipmentNotes?.trim() || null,
    qualityDocuments: data.qualityDocuments?.trim() || null,
    registrationNumber: data.registrationNumber?.trim() || null,
    registrationIssuedBy: data.registrationIssuedBy?.trim() || null,
    registrationIssuedAt: toOptionalDate(data.registrationIssuedAt),
    registrationValidUntil: toOptionalDate(data.registrationValidUntil),
    approvedAt: toOptionalDate(data.approvedAt),
    passportVersion: data.passportVersion?.trim() || null,
    notes: data.notes?.trim() || null,
  };
}

export async function upsertLaboratory(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = laboratoryFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля формы" };
    }

    const data = parsed.data;

    if (data.id) {
      const existing = await prisma.laboratory.findUnique({ where: { id: data.id } });
      if (!existing) return { ok: false, error: "Лаборатория не найдена" };
      assertCompanyResource(session.user, existing.companyId);
      const company = await prisma.company.findUnique({
        where: { id: existing.companyId },
        select: { enabledLabTypesCsv: true },
      });
      if (!company) return { ok: false, error: "Компания не найдена" };
      if (!isLaboratoryTypeEnabled(data.type, company.enabledLabTypesCsv)) {
        return { ok: false, error: "Этот тип лаборатории не разрешён для выбранной компании." };
      }
      await prisma.laboratory.update({
        where: { id: data.id },
        data: {
          name: data.name,
          type: data.type,
          customTypeName: data.customTypeName?.trim() || null,
          location: data.location?.trim() || null,
        },
      });
    } else {
      const companyId = await resolveCompanyForCreate(session.user, data.companyId);
      const company = await prisma.company.findUnique({ where: { id: companyId } });
      if (!company) return { ok: false, error: "Компания не найдена" };
      if (!isLaboratoryTypeEnabled(data.type, company.enabledLabTypesCsv)) {
        return { ok: false, error: "Этот тип лаборатории не разрешён для выбранной компании." };
      }
      const labCount = await prisma.laboratory.count({ where: { companyId } });
      if (labCount >= company.maxLaboratories) {
        return {
          ok: false,
          error: `Достигнут лимит лабораторий по тарифу (${company.maxLaboratories}). Увеличьте лимит в админке или удалите лишние.`,
        };
      }
      await prisma.laboratory.create({
        data: {
          companyId,
          name: data.name,
          type: data.type,
          customTypeName: data.customTypeName?.trim() || null,
          location: data.location?.trim() || null,
        },
      });
    }

    revalidatePath("/laboratories");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    return { ok: false, error: msg };
  }
}

export async function upsertLaboratoryPassport(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = laboratoryPassportFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля формы" };
    }

    const data = parsed.data;
    if (!data.id) return { ok: false, error: "Лаборатория не найдена" };

    const existing = await prisma.laboratory.findUnique({ where: { id: data.id } });
    if (!existing) return { ok: false, error: "Лаборатория не найдена" };
    assertCompanyResource(session.user, existing.companyId);

    const company = await prisma.company.findUnique({
      where: { id: existing.companyId },
      select: { enabledLabTypesCsv: true },
    });
    if (!company) return { ok: false, error: "Компания не найдена" };
    if (!isLaboratoryTypeEnabled(data.type, company.enabledLabTypesCsv)) {
      return { ok: false, error: "Этот тип лаборатории не разрешён для выбранной компании." };
    }

    await prisma.laboratory.update({
      where: { id: data.id },
      data: {
        name: data.name.trim(),
        type: data.type,
        customTypeName: data.customTypeName?.trim() || null,
        location: data.location?.trim() || null,
        passport: {
          upsert: {
            create: passportPayload(data),
            update: passportPayload(data),
          },
        },
      },
    });

    revalidatePath("/laboratories");
    revalidatePath("/dashboard");
    revalidatePath(`/laboratories/${data.id}`);
    revalidatePath(`/laboratories/${data.id}/passport`);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    return { ok: false, error: msg };
  }
}

export async function deleteLaboratory(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const existing = await prisma.laboratory.findUnique({ where: { id } });
    if (!existing) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, existing.companyId);

    await prisma.laboratory.delete({ where: { id } });
    revalidatePath("/laboratories");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка удаления";
    return { ok: false, error: msg };
  }
}
