import type { UserRole } from "@prisma/client";

export type SessionUserAccess = {
  role: UserRole;
  companyId: string | null;
};

/** Фильтр по companyId для тенантных сущностей. Супер-админ без компании видит все записи. */
export function companyIdFilter(user: SessionUserAccess): { companyId: string } | Record<string, never> {
  if (user.role === "SUPER_ADMIN" && !user.companyId) {
    return {};
  }
  if (!user.companyId) {
    throw new Error("У пользователя не задана компания");
  }
  return { companyId: user.companyId };
}

export function isSuperAdminWithoutCompany(user: SessionUserAccess): boolean {
  return user.role === "SUPER_ADMIN" && !user.companyId;
}

/** Просмотр данных компании (списки и карточки). */
export function canViewCompanyData(user: SessionUserAccess, companyId: string): boolean {
  if (user.role === "SUPER_ADMIN" && !user.companyId) {
    return true;
  }
  return user.companyId === companyId;
}
