import type { DeviceStatus, MovementAction } from "@prisma/client";

/** Выбор типа события журнала при смене статуса средства измерения. */
export function movementActionForStatusChange(
  prev: DeviceStatus,
  next: DeviceStatus
): MovementAction {
  if (prev === next) return "OTHER";
  if (next === "IN_REPAIR") return "SEND_TO_REPAIR";
  if (prev === "IN_REPAIR") return "RETURN_FROM_REPAIR";
  if (next === "PRESERVED") return "PRESERVE";
  if (prev === "PRESERVED" && next === "ACTIVE") return "ACTIVATE";
  if (prev === "RENTED" && next !== "RENTED") return "RENT_RETURN";
  if (next === "RENTED") return "RENT_OUT";
  if (next === "RETIRED") return "WRITE_OFF";
  if (next === "ACTIVE") return "ACTIVATE";
  return "OTHER";
}
