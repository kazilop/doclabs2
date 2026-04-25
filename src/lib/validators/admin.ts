import { z } from "zod";

export const adminCompanySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Название"),
  legalName: z.string().optional(),
  inn: z.string().optional(),
  kpp: z.string().optional(),
  ogrn: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  legalAddress: z.string().optional(),
  postalAddress: z.string().optional(),
  headName: z.string().optional(),
  headPosition: z.string().optional(),
  signatoryName: z.string().optional(),
  signatoryPosition: z.string().optional(),
  servicePlan: z.string().optional(),
  maxLaboratories: z.coerce.number().int().min(1).max(9999),
  maxDevices: z.coerce.number().int().min(1).max(999999),
  maxEngineers: z.coerce.number().int().min(1).max(999999),
  enabledLabTypesCsv: z.string().optional(),
});

export const adminUserCreateSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(8, "Минимум 8 символов"),
  name: z.string().optional(),
  role: z.enum(["SUPER_ADMIN", "COMPANY_ADMIN", "LAB_CHIEF", "ENGINEER"]),
  companyId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const adminUserUpdateSchema = z.object({
  id: z.string().min(1),
  email: z.string().email().optional(),
  password: z.string().min(8).optional().or(z.literal("")),
  name: z.string().optional(),
  role: z.enum(["SUPER_ADMIN", "COMPANY_ADMIN", "LAB_CHIEF", "ENGINEER"]).optional(),
  companyId: z.string().nullable().optional(),
  isActive: z.coerce.boolean().optional(),
});

export type AdminCompanyValues = z.infer<typeof adminCompanySchema>;
export type AdminUserCreateValues = z.infer<typeof adminUserCreateSchema>;
export type AdminUserUpdateValues = z.infer<typeof adminUserUpdateSchema>;
