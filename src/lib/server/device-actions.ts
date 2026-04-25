"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { deviceFormSchema } from "@/lib/validators/catalog";
import { canManageCatalog, resolveCompanyForCreate, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";
import { movementActionForStatusChange } from "@/lib/server/movement-from-device-status";
import type { DeviceCriticality } from "@prisma/client";

function parseManufactureYear(raw: string | undefined): number | null {
  const t = raw?.trim();
  if (!t) return null;
  const n = Number(t);
  if (!Number.isInteger(n) || n < 1900 || n > 2100) return null;
  return n;
}

function parseOptionalDate(raw: string | undefined): Date | null {
  const t = raw?.trim();
  if (!t) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function upsertDevice(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = deviceFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const manufactureYear = parseManufactureYear(d.manufactureYear);
    const warrantyUntil = parseOptionalDate(d.warrantyUntil);
    const criticality = (d.criticality ?? "MEDIUM") as DeviceCriticality;

    if (d.id) {
      const existing = await prisma.device.findUnique({ where: { id: d.id } });
      if (!existing) return { ok: false, error: "Средство измерения не найдено" };
      assertCompanyResource(session.user, existing.companyId);
      const prevStatus = existing.status;
      await prisma.$transaction(async (tx) => {
        await tx.device.update({
          where: { id: d.id },
          data: {
            name: d.name,
            serialNumber: d.serialNumber.trim(),
            model: d.model?.trim() || null,
            manufacturer: d.manufacturer?.trim() || null,
            type: d.type?.trim() || null,
            manufactureYear,
            criticality,
            blockedFromUse: d.blockedFromUse ?? false,
            warrantyUntil,
            firmwareVersion: d.firmwareVersion?.trim() || null,
            storageConditionsNote: d.storageConditionsNote?.trim() || null,
            status: d.status,
          },
        });
        if (prevStatus !== d.status) {
          const action = movementActionForStatusChange(prevStatus, d.status);
          await tx.movementLog.create({
            data: {
              deviceId: existing.id,
              companyId: existing.companyId,
              userId: session.user.id,
              action,
              targetType: "OTHER",
              targetLabel: `Статус: ${prevStatus} → ${d.status}`,
              comment: null,
            },
          });
        }
      });
      revalidatePath(`/devices/${d.id}`);
    } else {
      const companyId = await resolveCompanyForCreate(session.user, d.companyId);
      const company = await prisma.company.findUnique({ where: { id: companyId } });
      if (!company) return { ok: false, error: "Компания не найдена" };
      const devCount = await prisma.device.count({ where: { companyId } });
      if (devCount >= company.maxDevices) {
        return {
          ok: false,
          error: `Достигнут лимит средств измерения для компании (${company.maxDevices}).`,
        };
      }
      await prisma.device.create({
        data: {
          companyId,
          name: d.name,
          serialNumber: d.serialNumber.trim(),
          model: d.model?.trim() || null,
          manufacturer: d.manufacturer?.trim() || null,
          type: d.type?.trim() || null,
          manufactureYear,
          criticality,
          blockedFromUse: d.blockedFromUse ?? false,
          warrantyUntil,
          firmwareVersion: d.firmwareVersion?.trim() || null,
          storageConditionsNote: d.storageConditionsNote?.trim() || null,
          status: d.status,
        },
      });
    }

    revalidatePath("/devices");
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    revalidatePath("/activity");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    if (msg.includes("Unique constraint")) {
      return { ok: false, error: "В компании уже есть СИ с таким серийным номером" };
    }
    return { ok: false, error: msg };
  }
}
