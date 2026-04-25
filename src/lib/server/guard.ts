import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { SessionUserAccess } from "@/lib/access";

const MUTATE_ROLES: UserRole[] = ["SUPER_ADMIN", "COMPANY_ADMIN", "LAB_CHIEF"];

export function canManageCatalog(user: { role: UserRole }): boolean {
  return MUTATE_ROLES.includes(user.role);
}

/** Целевая компания для создания сущности */
export async function resolveCompanyForCreate(
  user: SessionUserAccess,
  formCompanyId: string | undefined
): Promise<string> {
  if (user.role === "SUPER_ADMIN" && !user.companyId) {
    if (!formCompanyId?.trim()) {
      throw new Error("Выберите компанию");
    }
    const c = await prisma.company.findUnique({ where: { id: formCompanyId } });
    if (!c) throw new Error("Компания не найдена");
    return formCompanyId;
  }
  if (!user.companyId) {
    throw new Error("У пользователя не задана компания");
  }
  return user.companyId;
}

/** Доступ к записи, принадлежащей companyId */
export function assertCompanyResource(user: SessionUserAccess, resourceCompanyId: string): void {
  if (user.role === "SUPER_ADMIN" && !user.companyId) {
    return;
  }
  if (!user.companyId || user.companyId !== resourceCompanyId) {
    throw new Error("Нет доступа к этой записи");
  }
}
