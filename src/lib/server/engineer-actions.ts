"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { engineerFormSchema } from "@/lib/validators/catalog";
import { canManageCatalog, resolveCompanyForCreate, assertCompanyResource } from "@/lib/server/guard";
import type { ActionResult } from "@/lib/server/laboratory-actions";

async function resolveLinkedUserId(
  userIdRaw: string | undefined,
  companyId: string,
  excludeEngineerId?: string
): Promise<string | null> {
  const trimmed = userIdRaw?.trim();
  if (!trimmed) return null;
  const u = await prisma.user.findUnique({ where: { id: trimmed } });
  if (!u) throw new Error("Пользователь не найден");
  if (u.companyId !== companyId) throw new Error("Пользователь должен быть в той же компании");
  await prisma.engineer.updateMany({
    where: {
      userId: trimmed,
      ...(excludeEngineerId ? { NOT: { id: excludeEngineerId } } : {}),
    },
    data: { userId: null },
  });
  return trimmed;
}

export async function upsertEngineer(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    if (!session?.user) return { ok: false, error: "Не авторизован" };
    if (!canManageCatalog(session.user)) return { ok: false, error: "Недостаточно прав" };

    const parsed = engineerFormSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const emailRaw = d.email?.trim() ?? "";
    let email: string | null = null;
    if (emailRaw) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
        return { ok: false, error: "Некорректный email" };
      }
      email = emailRaw;
    }

    if (d.id) {
      const existing = await prisma.engineer.findUnique({ where: { id: d.id } });
      if (!existing) return { ok: false, error: "Не найден" };
      assertCompanyResource(session.user, existing.companyId);
      const userId = await resolveLinkedUserId(d.userId, existing.companyId, d.id);
      await prisma.engineer.update({
        where: { id: d.id },
        data: {
          fullName: d.fullName.trim(),
          position: d.position?.trim() || null,
          email,
          phone: d.phone?.trim() || null,
          userId,
        },
      });
      revalidatePath(`/engineers/${d.id}`);
    } else {
      const companyId = await resolveCompanyForCreate(session.user, d.companyId);
      const company = await prisma.company.findUnique({ where: { id: companyId } });
      if (!company) return { ok: false, error: "Компания не найдена" };
      const engCount = await prisma.engineer.count({ where: { companyId } });
      if (engCount >= company.maxEngineers) {
        return {
          ok: false,
          error: `Достигнут лимит специалистов для компании (${company.maxEngineers}).`,
        };
      }
      const userId = await resolveLinkedUserId(d.userId, companyId);
      const created = await prisma.engineer.create({
        data: {
          companyId,
          fullName: d.fullName.trim(),
          position: d.position?.trim() || null,
          email,
          phone: d.phone?.trim() || null,
          userId,
        },
      });
      revalidatePath(`/engineers/${created.id}`);
    }

    revalidatePath("/engineers");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка сохранения";
    if (msg.includes("Unique constraint")) {
      return { ok: false, error: "Этот пользователь уже привязан к другой карточке" };
    }
    return { ok: false, error: msg };
  }
}
