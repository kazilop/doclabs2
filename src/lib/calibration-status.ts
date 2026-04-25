import type { CalibrationStatus } from "@prisma/client";
import { addDays, startOfDay } from "date-fns";

/** Статус поверки по дате окончания (как в отчётах). */
export function calibrationStatusFromExpiry(expiryDate: Date, now = new Date()): CalibrationStatus {
  const exp = startOfDay(expiryDate);
  const today = startOfDay(now);
  if (exp < today) return "EXPIRED";
  if (exp <= addDays(today, 30)) return "EXPIRING";
  return "VALID";
}
