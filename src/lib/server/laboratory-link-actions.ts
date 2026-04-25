"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { canManageCatalog, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";

async function loadLabAndAssert(laboratoryId: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Не авторизован");
  if (!canManageCatalog(session.user)) throw new Error("Недостаточно прав");
  const lab = await prisma.laboratory.findUnique({ where: { id: laboratoryId } });
  if (!lab) throw new Error("Лаборатория не найдена");
  assertCompanyResource(session.user, lab.companyId);
  return { session, lab };
}

export async function linkDeviceToLaboratory(laboratoryId: string, deviceId: string): Promise<ActionResult> {
  try {
    const { lab } = await loadLabAndAssert(laboratoryId);
    const device = await prisma.device.findUnique({ where: { id: deviceId } });
    if (!device) return { ok: false, error: "Средство измерения не найдено" };
    if (device.companyId !== lab.companyId) {
      return { ok: false, error: "Средство измерения из другой компании" };
    }
    await prisma.laboratoryDevice.create({
      data: { laboratoryId, deviceId },
    });
    revalidatePath("/laboratories");
    revalidatePath(`/laboratories/${laboratoryId}`);
    revalidatePath("/devices");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка";
    if (msg.includes("Unique constraint")) {
      return { ok: false, error: "Это средство измерения уже закреплено за лабораторией" };
    }
    return { ok: false, error: msg };
  }
}

export async function unlinkDeviceFromLaboratory(laboratoryId: string, deviceId: string): Promise<ActionResult> {
  try {
    await loadLabAndAssert(laboratoryId);
    await prisma.laboratoryDevice.deleteMany({ where: { laboratoryId, deviceId } });
    revalidatePath("/laboratories");
    revalidatePath(`/laboratories/${laboratoryId}`);
    revalidatePath("/devices");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function linkEngineerToLaboratory(laboratoryId: string, engineerId: string): Promise<ActionResult> {
  try {
    const { lab } = await loadLabAndAssert(laboratoryId);
    const engineer = await prisma.engineer.findUnique({ where: { id: engineerId } });
    if (!engineer) return { ok: false, error: "Специалист не найден" };
    if (engineer.companyId !== lab.companyId) {
      return { ok: false, error: "Специалист из другой компании" };
    }
    await prisma.laboratoryEngineer.create({
      data: { laboratoryId, engineerId },
    });
    revalidatePath("/laboratories");
    revalidatePath(`/laboratories/${laboratoryId}`);
    revalidatePath("/engineers");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка";
    if (msg.includes("Unique constraint")) {
      return { ok: false, error: "Специалист уже закреплён за этой лабораторией" };
    }
    return { ok: false, error: msg };
  }
}

export async function unlinkEngineerFromLaboratory(laboratoryId: string, engineerId: string): Promise<ActionResult> {
  try {
    await loadLabAndAssert(laboratoryId);
    await prisma.laboratoryEngineer.deleteMany({ where: { laboratoryId, engineerId } });
    revalidatePath("/laboratories");
    revalidatePath(`/laboratories/${laboratoryId}`);
    revalidatePath("/engineers");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}
