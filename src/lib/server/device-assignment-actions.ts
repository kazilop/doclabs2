"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { issueDeviceAssignmentSchema } from "@/lib/validators/catalog";
import { canManageCatalog, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";

export async function issueDeviceAssignment(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = issueDeviceAssignmentSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const { deviceId, engineerId, comment } = parsed.data;

    const [device, engineer] = await Promise.all([
      prisma.device.findUnique({ where: { id: deviceId } }),
      prisma.engineer.findUnique({ where: { id: engineerId } }),
    ]);
    if (!device) return { ok: false, error: "Средство измерения не найдено" };
    if (!engineer) return { ok: false, error: "Специалист не найден" };
    if (device.companyId !== engineer.companyId) {
      return { ok: false, error: "Средство измерения и специалист должны относиться к одной компании" };
    }
    assertCompanyResource(session.user, device.companyId);

    const open = await prisma.engineerDeviceAssignment.findFirst({
      where: { deviceId, returnedAt: null },
    });
    if (open) {
      return { ok: false, error: "СИ уже числится на руках (закройте выдачу или примите возврат)" };
    }

    const commentTrim = comment?.trim() || null;
    await prisma.$transaction(async (tx) => {
      await tx.engineerDeviceAssignment.create({
        data: {
          companyId: device.companyId,
          deviceId,
          engineerId,
          comment: commentTrim,
        },
      });
      await tx.movementLog.create({
        data: {
          deviceId,
          companyId: device.companyId,
          userId: session.user.id,
          action: "ISSUED",
          targetType: "ENGINEER",
          targetId: engineerId,
          targetLabel: engineer.fullName,
          comment: commentTrim,
        },
      });
    });

    revalidatePath("/devices");
    revalidatePath(`/devices/${deviceId}`);
    revalidatePath("/engineers");
    revalidatePath(`/engineers/${engineerId}`);
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    revalidatePath("/activity");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function returnDeviceAssignment(assignmentId: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const row = await prisma.engineerDeviceAssignment.findUnique({
      where: { id: assignmentId },
    });
    if (!row) return { ok: false, error: "Запись не найдена" };
    assertCompanyResource(session.user, row.companyId);
    if (row.returnedAt) return { ok: false, error: "Уже отмечен возврат" };

    const engineer = await prisma.engineer.findUnique({
      where: { id: row.engineerId },
      select: { fullName: true },
    });

    await prisma.$transaction(async (tx) => {
      await tx.engineerDeviceAssignment.update({
        where: { id: assignmentId },
        data: { returnedAt: new Date() },
      });
      await tx.movementLog.create({
        data: {
          deviceId: row.deviceId,
          companyId: row.companyId,
          userId: session.user.id,
          action: "RETURNED",
          targetType: "ENGINEER",
          targetId: row.engineerId,
          targetLabel: engineer?.fullName ?? null,
        },
      });
    });

    revalidatePath("/devices");
    revalidatePath(`/devices/${row.deviceId}`);
    revalidatePath("/engineers");
    revalidatePath(`/engineers/${row.engineerId}`);
    revalidatePath("/dashboard");
    revalidatePath("/reports");
    revalidatePath("/activity");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}
