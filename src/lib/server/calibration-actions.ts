"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { calibrationFormSchema, calibrationUpdateSchema } from "@/lib/validators/catalog";
import { canManageCatalog, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";
import { calibrationStatusFromExpiry } from "@/lib/calibration-status";

function parseLocalDate(s: string): Date {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error("Некорректная дата");
  return d;
}

function revalidateCalibration(deviceId: string) {
  revalidatePath("/devices");
  revalidatePath(`/devices/${deviceId}`);
  revalidatePath("/reports");
  revalidatePath("/dashboard");
}

export async function createCalibration(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = calibrationFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const device = await prisma.device.findUnique({ where: { id: d.deviceId } });
    if (!device) return { ok: false, error: "Средство измерения не найдено" };
    assertCompanyResource(session.user, device.companyId);

    const date = parseLocalDate(d.date);
    const expiryDate = parseLocalDate(d.expiryDate);
    const fileUrl = d.fileUrl?.trim() || "—";
    const status = calibrationStatusFromExpiry(expiryDate);

    await prisma.calibration.create({
      data: {
        deviceId: d.deviceId,
        date,
        expiryDate,
        certificateNumber: d.certificateNumber.trim(),
        fileUrl,
        status,
      },
    });

    revalidateCalibration(d.deviceId);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    return { ok: false, error: msg };
  }
}

export async function updateCalibration(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = calibrationUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const existing = await prisma.calibration.findUnique({
      where: { id: d.id },
      include: { device: true },
    });
    if (!existing) return { ok: false, error: "Запись не найдена" };
    assertCompanyResource(session.user, existing.device.companyId);

    const date = parseLocalDate(d.date);
    const expiryDate = parseLocalDate(d.expiryDate);
    const fileUrl = d.fileUrl?.trim() || "—";
    const status = calibrationStatusFromExpiry(expiryDate);

    await prisma.calibration.update({
      where: { id: d.id },
      data: {
        date,
        expiryDate,
        certificateNumber: d.certificateNumber.trim(),
        fileUrl,
        status,
      },
    });

    revalidateCalibration(existing.deviceId);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    return { ok: false, error: msg };
  }
}

export async function deleteCalibration(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const existing = await prisma.calibration.findUnique({
      where: { id },
      include: { device: true },
    });
    if (!existing) return { ok: false, error: "Не найдено" };
    assertCompanyResource(session.user, existing.device.companyId);

    const deviceId = existing.deviceId;
    await prisma.calibration.delete({ where: { id } });
    revalidateCalibration(deviceId);
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка удаления";
    return { ok: false, error: msg };
  }
}
