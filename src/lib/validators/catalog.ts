import { z } from "zod";
import { inferPassportProfile } from "@/lib/laboratory-passport-profile";

export const laboratoryFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Укажите название"),
  type: z.enum(["LNK", "ELECTRO_LAB", "OTHER"]),
  passportProfile: z.enum(["UNIVERSAL", "ETL", "ACCREDITATION"]).optional(),
  customTypeName: z.string().optional(),
  location: z.string().optional(),
  companyId: z.string().optional(),
});

export const laboratoryPassportFormSchema = laboratoryFormSchema.extend({
  passportProfile: z.enum(["UNIVERSAL", "ETL", "ACCREDITATION"]),
  labCode: z.string().optional(),
  departmentName: z.string().optional(),
  headName: z.string().optional(),
  headPosition: z.string().optional(),
  responsibleName: z.string().optional(),
  responsiblePosition: z.string().optional(),
  createdBasis: z.string().optional(),
  scopeDescription: z.string().optional(),
  methodsAndStandards: z.string().optional(),
  roomsSummary: z.string().optional(),
  environmentConditions: z.string().optional(),
  equipmentNotes: z.string().optional(),
  qualityDocuments: z.string().optional(),
  registrationNumber: z.string().optional(),
  registrationIssuedBy: z.string().optional(),
  registrationIssuedAt: z.string().optional(),
  registrationValidUntil: z.string().optional(),
  approvedAt: z.string().optional(),
  passportVersion: z.string().optional(),
  notes: z.string().optional(),
});

export const deviceFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Укажите наименование"),
  serialNumber: z.string().min(1, "Укажите серийный номер"),
  model: z.string().optional(),
  manufacturer: z.string().optional(),
  type: z.string().optional(),
  /** Парсится в server action (число 1900–2100 или пусто → null). */
  manufactureYear: z.string().optional(),
  criticality: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  blockedFromUse: z.boolean().optional(),
  warrantyUntil: z.string().optional(),
  firmwareVersion: z.string().optional(),
  storageConditionsNote: z.string().optional(),
  status: z.enum(["ACTIVE", "PRESERVED", "RENTED", "IN_REPAIR", "RETIRED"]),
  companyId: z.string().optional(),
});

export const engineerFormSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(1, "Укажите ФИО"),
  position: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  companyId: z.string().optional(),
  /** Учётная запись пользователя (тот же tenant). */
  userId: z.string().optional(),
});

export const calibrationFormSchema = z.object({
  deviceId: z.string().min(1),
  date: z.string().min(1, "Дата поверки"),
  expiryDate: z.string().min(1, "Дата окончания"),
  certificateNumber: z.string().min(1, "Номер сертификата"),
  fileUrl: z.string().optional(),
});

export const calibrationDialogFormSchema = calibrationFormSchema
  .omit({ deviceId: true })
  .extend({ id: z.string().optional() });
export type CalibrationDialogFormValues = z.infer<typeof calibrationDialogFormSchema>;

export const calibrationUpdateSchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1, "Дата поверки"),
  expiryDate: z.string().min(1, "Дата окончания"),
  certificateNumber: z.string().min(1, "Номер сертификата"),
  fileUrl: z.string().optional(),
});
export type CalibrationUpdateValues = z.infer<typeof calibrationUpdateSchema>;

export const certificateFormSchema = z.object({
  id: z.string().optional(),
  engineerId: z.string().min(1),
  type: z.string().min(1, "Укажите тип"),
  number: z.string().min(1, "Укажите номер"),
  issueDate: z.string().min(1, "Дата выдачи"),
  expiryDate: z.string().min(1, "Дата окончания"),
  fileUrl: z.string().optional(),
  status: z.enum(["VALID", "EXPIRING", "EXPIRED"]),
});

export const certificateDialogFormSchema = certificateFormSchema.omit({ engineerId: true });
export type CertificateDialogFormValues = z.infer<typeof certificateDialogFormSchema>;

export type LaboratoryFormValues = z.infer<typeof laboratoryFormSchema>;
export type LaboratoryPassportFormValues = z.infer<typeof laboratoryPassportFormSchema>;
export type DeviceFormValues = z.infer<typeof deviceFormSchema>;
export type EngineerFormValues = z.infer<typeof engineerFormSchema>;
export type CalibrationFormValues = z.infer<typeof calibrationFormSchema>;
export type CertificateFormValues = z.infer<typeof certificateFormSchema>;

export function defaultPassportProfileForType(type: "LNK" | "ELECTRO_LAB" | "OTHER") {
  return inferPassportProfile(type);
}

export const issueDeviceAssignmentSchema = z.object({
  deviceId: z.string().min(1),
  engineerId: z.string().min(1),
  comment: z.string().optional(),
});
export type IssueDeviceAssignmentValues = z.infer<typeof issueDeviceAssignmentSchema>;
