import type { CertificateStatus } from "@prisma/client";
import { addDays, startOfDay } from "date-fns";

export function certificateStatusFromExpiry(expiryDate: Date, now = new Date()): CertificateStatus {
  const exp = startOfDay(expiryDate);
  const today = startOfDay(now);
  if (exp < today) return "EXPIRED";
  if (exp <= addDays(today, 30)) return "EXPIRING";
  return "VALID";
}
