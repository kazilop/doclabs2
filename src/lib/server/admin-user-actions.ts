"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";
import { adminUserCreateSchema, adminUserUpdateSchema } from "@/lib/validators/admin";
import type { UserRole } from "@prisma/client";
import type { ActionResult } from "@/lib/server/laboratory-actions";

function assertSuper(session: { user: { role: string; id: string } } | null): ActionResult | null {
  if (!session?.user) return { ok: false, error: "Не авторизован" };
  if (session.user.role !== "SUPER_ADMIN") return { ok: false, error: "Только супер-админ" };
  return null;
}

export async function createUserAdmin(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    const deny = assertSuper(session);
    if (deny) return deny;

    const parsed = adminUserCreateSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    if (d.role === "SUPER_ADMIN" && d.companyId?.trim()) {
      return { ok: false, error: "У супер-админа не должно быть компании" };
    }
    if (d.role !== "SUPER_ADMIN" && !d.companyId?.trim()) {
      return { ok: false, error: "Выберите компанию для этой роли" };
    }

    const passwordHash = await hash(d.password, 12);
    await prisma.user.create({
      data: {
        email: d.email.trim().toLowerCase(),
        passwordHash,
        name: d.name?.trim() || null,
        role: d.role as UserRole,
        companyId: d.role === "SUPER_ADMIN" ? null : d.companyId!.trim(),
        isActive: d.isActive !== false,
      },
    });

    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка";
    if (msg.includes("Unique constraint")) return { ok: false, error: "Email уже занят" };
    return { ok: false, error: msg };
  }
}

export async function updateUserAdmin(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    const deny = assertSuper(session);
    if (deny) return deny;

    const parsed = adminUserUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const existing = await prisma.user.findUnique({ where: { id: d.id } });
    if (!existing) return { ok: false, error: "Пользователь не найден" };

    const role = (d.role ?? existing.role) as UserRole;
    let companyId: string | null = existing.companyId;
    if (d.companyId !== undefined) {
      companyId = d.companyId;
    }
    if (role === "SUPER_ADMIN") {
      companyId = null;
    } else if (!companyId) {
      return { ok: false, error: "Укажите компанию" };
    }

    const data: {
      email?: string;
      name?: string | null;
      role?: UserRole;
      companyId?: string | null;
      isActive?: boolean;
      passwordHash?: string;
    } = {
      role,
      companyId,
    };

    if (d.email?.trim()) data.email = d.email.trim().toLowerCase();
    if (d.name !== undefined) data.name = d.name?.trim() || null;
    if (d.isActive !== undefined) data.isActive = d.isActive;
    if (d.password && d.password.length >= 8) {
      data.passwordHash = await hash(d.password, 12);
    }

    await prisma.user.update({
      where: { id: d.id },
      data,
    });

    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Ошибка";
    if (msg.includes("Unique constraint")) return { ok: false, error: "Email уже занят" };
    return { ok: false, error: msg };
  }
}
