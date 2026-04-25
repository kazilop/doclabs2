"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { certificateFormSchema } from "@/lib/validators/catalog";
import { canManageCatalog, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";
import { certificateStatusFromExpiry } from "@/lib/certificate-status";

function parseLocalDate(s: string): Date {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error("Некорректная дата");
  return d;
}

export async function upsertCertificate(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = certificateFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const fileUrl = d.fileUrl?.trim() || "—";
    const issueDate = parseLocalDate(d.issueDate);
    const expiryDate = parseLocalDate(d.expiryDate);
    const status = certificateStatusFromExpiry(expiryDate);
    let engineerPageId: string;

    if (d.id) {
      const existing = await prisma.certificate.findUnique({
        where: { id: d.id },
        include: { engineer: true },
      });
      if (!existing) return { ok: false, error: "Удостоверение не найдено" };
      assertCompanyResource(session.user, existing.engineer.companyId);
      engineerPageId = existing.engineerId;
      await prisma.certificate.update({
        where: { id: d.id },
        data: {
          type: d.type.trim(),
          number: d.number.trim(),
          issueDate,
          expiryDate,
          fileUrl,
          status,
        },
      });
    } else {
      const engineer = await prisma.engineer.findUnique({ where: { id: d.engineerId } });
      if (!engineer) return { ok: false, error: "Специалист не найден" };
      assertCompanyResource(session.user, engineer.companyId);
      engineerPageId = d.engineerId;
      await prisma.certificate.create({
        data: {
          engineerId: d.engineerId,
          type: d.type.trim(),
          number: d.number.trim(),
          issueDate,
          expiryDate,
          fileUrl,
          status,
        },
      });
    }

    revalidatePath("/engineers");
    revalidatePath(`/engineers/${engineerPageId}`);
    revalidatePath("/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка сохранения" };
  }
}

export async function deleteCertificate(id: string, engineerId: string): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const existing = await prisma.certificate.findUnique({
      where: { id },
      include: { engineer: true },
    });
    if (!existing) return { ok: false, error: "Не найдено" };
    if (existing.engineerId !== engineerId) return { ok: false, error: "Несоответствие данных" };
    assertCompanyResource(session.user, existing.engineer.companyId);

    await prisma.certificate.delete({ where: { id } });
    revalidatePath("/engineers");
    revalidatePath(`/engineers/${engineerId}`);
    revalidatePath("/reports");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка удаления" };
  }
}
