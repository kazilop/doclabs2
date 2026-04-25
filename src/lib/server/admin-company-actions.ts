"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { adminCompanySchema } from "@/lib/validators/admin";
import type { ActionResult } from "@/lib/server/laboratory-actions";
import { parseEnabledLaboratoryTypes } from "@/lib/laboratory-type-policy";

function assertSuper(session: { user: { role: string } } | null): ActionResult | null {
  if (!session?.user) return { ok: false, error: "Не авторизован" };
  if (session.user.role !== "SUPER_ADMIN") return { ok: false, error: "Только супер-админ" };
  return null;
}

export async function upsertCompanyAdmin(raw: unknown): Promise<ActionResult> {
  try {
    const session = await auth();
    const deny = assertSuper(session);
    if (deny) return deny;

    const parsed = adminCompanySchema.safeParse(raw);
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      return { ok: false, error: msg ?? "Проверьте поля" };
    }

    const d = parsed.data;
    const enabledLabTypesCsv = parseEnabledLaboratoryTypes(d.enabledLabTypesCsv).join(",");
    const profileData = {
      ogrn: d.ogrn?.trim() || null,
      website: d.website?.trim() || null,
      legalAddress: d.legalAddress?.trim() || null,
      postalAddress: d.postalAddress?.trim() || null,
      headName: d.headName?.trim() || null,
      headPosition: d.headPosition?.trim() || null,
      signatoryName: d.signatoryName?.trim() || null,
      signatoryPosition: d.signatoryPosition?.trim() || null,
    };
    const data = {
      name: d.name.trim(),
      legalName: d.legalName?.trim() || null,
      inn: d.inn?.trim() || null,
      kpp: d.kpp?.trim() || null,
      email: d.email?.trim() || null,
      phone: d.phone?.trim() || null,
      servicePlan: d.servicePlan?.trim() || "START",
      maxLaboratories: d.maxLaboratories,
      maxDevices: d.maxDevices,
      maxEngineers: d.maxEngineers,
      enabledLabTypesCsv,
    };

    if (d.id) {
      await prisma.company.update({
        where: { id: d.id },
        data: {
          ...data,
          documentProfile: {
            upsert: {
              create: profileData,
              update: profileData,
            },
          },
        },
      });
    } else {
      await prisma.company.create({
        data: {
          ...data,
          documentProfile: {
            create: profileData,
          },
        },
      });
    }

    revalidatePath("/admin");
    revalidatePath("/dashboard");
    revalidatePath("/laboratories");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}

export async function deleteCompanyAdmin(id: string): Promise<ActionResult> {
  try {
    const session = await auth();
    const deny = assertSuper(session);
    if (deny) return deny;

    const [users, labs, devices] = await Promise.all([
      prisma.user.count({ where: { companyId: id } }),
      prisma.laboratory.count({ where: { companyId: id } }),
      prisma.device.count({ where: { companyId: id } }),
    ]);
    if (users + labs + devices > 0) {
      return {
        ok: false,
        error: "Нельзя удалить: есть пользователи, лаборатории или средства измерения в учёте. Сначала перенесите или удалите данные.",
      };
    }
    await prisma.company.delete({ where: { id } });
    revalidatePath("/admin");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка удаления" };
  }
}
