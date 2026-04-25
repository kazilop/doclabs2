import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { format, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import { movementActionLabel } from "@/lib/labels";
import type { MovementAction, Prisma } from "@prisma/client";

const PERIODS = [7, 30, 90, 180] as const;

function parseDays(raw: string | null): number {
  const value = Number(raw);
  return PERIODS.includes(value as (typeof PERIODS)[number]) ? value : 30;
}

function escapeCsv(value: string | number | null | undefined) {
  const text = value == null ? "" : String(value);
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Не авторизован", { status: 401 });
  }

  const url = new URL(request.url);
  const days = parseDays(url.searchParams.get("days"));
  const rawAction = url.searchParams.get("action");
  const action = rawAction && rawAction in movementActionLabel ? (rawAction as MovementAction) : undefined;

  const tenant = companyIdFilter(session.user);
  const where: Prisma.MovementLogWhereInput =
    "companyId" in tenant
      ? { companyId: tenant.companyId, date: { gte: subDays(new Date(), days) }, action: action ?? undefined }
      : { date: { gte: subDays(new Date(), days) }, action: action ?? undefined };

  const rows = await prisma.movementLog.findMany({
    where,
    include: {
      device: { select: { name: true, serialNumber: true } },
      user: { select: { name: true, email: true } },
      company: { select: { name: true } },
    },
    orderBy: { date: "desc" },
    take: 1000,
  });

  const header = [["date", "action", "company", "device", "serialNumber", "target", "comment", "user"].join(",")];
  const body = rows.map((row) =>
    [
      format(row.date, "dd.MM.yyyy HH:mm", { locale: ru }),
      movementActionLabel[row.action],
      row.company?.name ?? "",
      row.device.name,
      row.device.serialNumber,
      row.targetLabel ?? row.targetId ?? "",
      row.comment ?? "",
      row.user?.name ?? row.user?.email ?? "",
    ]
      .map(escapeCsv)
      .join(",")
  );

  return new Response([...header, ...body].join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="activity-${days}d.csv"`,
    },
  });
}
