import type { LaboratoryType, PassportProfile } from "@prisma/client";

export type PassportFieldKey =
  | "name"
  | "type"
  | "passportProfile"
  | "location"
  | "labCode"
  | "departmentName"
  | "headName"
  | "headPosition"
  | "responsibleName"
  | "responsiblePosition"
  | "createdBasis"
  | "scopeDescription"
  | "methodsAndStandards"
  | "roomsSummary"
  | "environmentConditions"
  | "equipmentNotes"
  | "qualityDocuments"
  | "registrationNumber"
  | "registrationIssuedBy"
  | "registrationIssuedAt"
  | "registrationValidUntil"
  | "approvedAt"
  | "passportVersion"
  | "notes";

export const passportProfileLabel: Record<PassportProfile, string> = {
  UNIVERSAL: "Универсальный",
  ETL: "ЭТЛ",
  ACCREDITATION: "Аккредитация",
};

export const passportFieldLabel: Record<PassportFieldKey, string> = {
  name: "Наименование лаборатории",
  type: "Тип лаборатории",
  passportProfile: "Профиль паспорта",
  location: "Адрес или расположение",
  labCode: "Код или номер лаборатории",
  departmentName: "Подразделение",
  headName: "Руководитель лаборатории",
  headPosition: "Должность руководителя",
  responsibleName: "Ответственное лицо",
  responsiblePosition: "Должность ответственного",
  createdBasis: "Основание создания",
  scopeDescription: "Область работ",
  methodsAndStandards: "Методики и нормативные документы",
  roomsSummary: "Помещения",
  environmentConditions: "Условия окружающей среды",
  equipmentNotes: "Оснащение и примечания по оборудованию",
  qualityDocuments: "Документы системы качества",
  registrationNumber: "Регистрационный номер",
  registrationIssuedBy: "Кем выдана регистрация",
  registrationIssuedAt: "Дата выдачи регистрации",
  registrationValidUntil: "Срок действия регистрации",
  approvedAt: "Дата утверждения паспорта",
  passportVersion: "Версия паспорта",
  notes: "Примечания",
};

export const passportRequiredFields: Record<PassportProfile, PassportFieldKey[]> = {
  UNIVERSAL: [
    "name",
    "passportProfile",
    "location",
    "headName",
    "headPosition",
    "scopeDescription",
    "roomsSummary",
    "approvedAt",
  ],
  ETL: [
    "name",
    "passportProfile",
    "location",
    "headName",
    "headPosition",
    "responsibleName",
    "responsiblePosition",
    "scopeDescription",
    "methodsAndStandards",
    "registrationNumber",
    "registrationIssuedBy",
    "registrationIssuedAt",
    "registrationValidUntil",
    "approvedAt",
  ],
  ACCREDITATION: [
    "name",
    "passportProfile",
    "location",
    "headName",
    "headPosition",
    "scopeDescription",
    "methodsAndStandards",
    "roomsSummary",
    "environmentConditions",
    "qualityDocuments",
    "approvedAt",
  ],
};

export const passportProfileSections: Record<PassportProfile, string[]> = {
  UNIVERSAL: [
    "Общие сведения",
    "Реквизиты организации",
    "Руководитель и ответственные",
    "Помещения и условия работы",
    "Персонал и средства измерения",
  ],
  ETL: [
    "Общие сведения",
    "Регистрационные сведения",
    "Ответственные лица и допуски",
    "Электроизмерения и нормативная база",
    "Приборы и персонал",
  ],
  ACCREDITATION: [
    "Общие сведения",
    "Область работ и методики",
    "Персонал",
    "Средства измерения и оборудование",
    "Помещения и система качества",
  ],
};

export function inferPassportProfile(type: LaboratoryType): PassportProfile {
  switch (type) {
    case "ELECTRO_LAB":
      return "ETL";
    case "LNK":
      return "ACCREDITATION";
    default:
      return "UNIVERSAL";
  }
}

export function isPassportFieldFilled(value: unknown): boolean {
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (typeof value === "string") return value.trim().length > 0;
  return value !== null && value !== undefined;
}
