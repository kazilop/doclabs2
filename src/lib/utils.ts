import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, differenceInDays } from "date-fns";
import { ru } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "dd.MM.yyyy", { locale: ru });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return format(new Date(date), "dd.MM.yyyy HH:mm", { locale: ru });
}

export function getCalibrationStatus(validUntil: Date | null | undefined): "VALID" | "EXPIRING_SOON" | "EXPIRED" {
  if (!validUntil) return "EXPIRED";
  const days = differenceInDays(new Date(validUntil), new Date());
  if (days < 0) return "EXPIRED";
  if (days <= 30) return "EXPIRING_SOON";
  return "VALID";
}

export function getCertificateStatus(validUntil: Date | null | undefined): "VALID" | "EXPIRING_SOON" | "EXPIRED" {
  if (!validUntil) return "VALID";
  const days = differenceInDays(new Date(validUntil), new Date());
  if (days < 0) return "EXPIRED";
  if (days <= 30) return "EXPIRING_SOON";
  return "VALID";
}

export function daysUntil(date: Date | null | undefined): number | null {
  if (!date) return null;
  return differenceInDays(new Date(date), new Date());
}

/** Ссылка на вложение поверки/сертификата: https или путь на этом сайте. */
export function isCalibrationAttachmentUrl(url: string | null | undefined): boolean {
  if (!url || url === "—") return false;
  return /^https?:\/\//i.test(url) || url.startsWith("/");
}

/** Локальный PNG (скрин ФГИС и т.п.) — можно предложить скачивание. */
export function isLikelyPngAttachmentUrl(url: string): boolean {
  return /\.png(\?|#|$)/i.test(url) || url.includes("/fgis-import/");
}

export const LAB_TYPE_LABELS: Record<string, string> = {
  METROLOGICAL: "Метрологическая",
  ELECTRICAL: "Электрическая",
  CHEMICAL: "Химическая",
  THERMAL: "Тепловая",
  MECHANICAL: "Механическая",
  OTHER: "Другой тип",
};

export const DEVICE_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Активен",
  CALIBRATION_REQUIRED: "Требует поверки",
  EXPIRED: "Просрочен",
  DECOMMISSIONED: "Списан",
  REPAIR: "На ремонте",
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Супер-администратор",
  COMPANY_ADMIN: "Администратор компании",
  LAB_CHIEF: "Начальник лаборатории",
  ENGINEER: "Специалист",
};

export const MOVEMENT_TYPE_LABELS: Record<string, string> = {
  ISSUED: "Выдан",
  RETURNED: "Возвращён",
  TRANSFERRED: "Передан",
  DECOMMISSIONED: "Списан",
};

export const SERVICE_PLAN_LABELS: Record<string, string> = {
  FREE: "Бесплатный",
  BASIC: "Базовый",
  PRO: "Профессиональный",
  ENTERPRISE: "Корпоративный",
};
