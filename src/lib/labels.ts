import type {
  CalibrationStatus,
  CapaStatus,
  CertificateStatus,
  CompetencyLevel,
  ControlledDocStatus,
  DeviceCriticality,
  DeviceStatus,
  EquipmentTicketStatus,
  InternalAuditStatus,
  LaboratoryType,
  MovementAction,
  PassportProfile,
  RiskSeverity,
  UserRole,
} from "@prisma/client";

export const userRoleLabel: Record<UserRole, string> = {
  SUPER_ADMIN: "Супер-админ",
  COMPANY_ADMIN: "Админ компании",
  LAB_CHIEF: "Начальник лаборатории",
  ENGINEER: "Специалист",
};

export const labTypeLabel: Record<LaboratoryType, string> = {
  LNK: "ЛНК",
  ELECTRO_LAB: "Электролаборатория",
  OTHER: "Прочее",
};

export const passportProfileLabel: Record<PassportProfile, string> = {
  UNIVERSAL: "Универсальный",
  ETL: "ЭТЛ",
  ACCREDITATION: "Аккредитация",
};

export const deviceStatusLabel: Record<DeviceStatus, string> = {
  ACTIVE: "В работе",
  PRESERVED: "На хранении",
  RENTED: "В аренде",
  IN_REPAIR: "В ремонте",
  RETIRED: "Списан",
};

export const calibrationStatusLabel: Record<CalibrationStatus, string> = {
  VALID: "Действует",
  EXPIRING: "Истекает",
  EXPIRED: "Просрочено",
};

export const certificateStatusLabel: Record<CertificateStatus, string> = {
  VALID: "Действует",
  EXPIRING: "Истекает",
  EXPIRED: "Просрочено",
};

export const movementActionLabel: Record<MovementAction, string> = {
  ISSUED: "Выдача специалисту",
  RETURNED: "Возврат от специалиста",
  RENT_OUT: "Сдача в аренду",
  RENT_RETURN: "Возврат из аренды",
  PRESERVE: "Перевод на хранение",
  ACTIVATE: "Ввод в работу",
  SEND_TO_REPAIR: "Отправка в ремонт",
  RETURN_FROM_REPAIR: "Возврат из ремонта",
  WRITE_OFF: "Списание",
  OTHER: "Прочее",
};

export const deviceCriticalityLabel: Record<DeviceCriticality, string> = {
  LOW: "Низкая",
  MEDIUM: "Средняя",
  HIGH: "Высокая",
  CRITICAL: "Критическая",
};

export const capaStatusLabel: Record<CapaStatus, string> = {
  OPEN: "Открыто",
  INVESTIGATION: "Анализ причин",
  ACTION: "Действия",
  VERIFIED: "Проверка эффективности",
  CLOSED: "Закрыто",
};

export const auditStatusLabel: Record<InternalAuditStatus, string> = {
  PLANNED: "Запланирован",
  IN_PROGRESS: "В процессе",
  COMPLETED: "Завершён",
  FOLLOWUP: "Контроль мер",
};

export const ticketStatusLabel: Record<EquipmentTicketStatus, string> = {
  OPEN: "Открыта",
  IN_PROGRESS: "В работе",
  RESOLVED: "Решена",
  CANCELLED: "Отменена",
};

export const docStatusLabel: Record<ControlledDocStatus, string> = {
  DRAFT: "Черновик",
  EFFECTIVE: "Действует",
  OBSOLETE: "Устарел",
};

export const riskSeverityLabel: Record<RiskSeverity, string> = {
  LOW: "Низкий",
  MEDIUM: "Средний",
  HIGH: "Высокий",
  CRITICAL: "Критический",
};

export const competencyLevelLabel: Record<CompetencyLevel, string> = {
  TRAINED: "Обучен",
  AUTHORIZED: "Допущен",
  EXPERT: "Эксперт / наставник",
};
