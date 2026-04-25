import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { calibrationStatusLabel, certificateStatusLabel } from "@/lib/labels";
import { addDays, format } from "date-fns";
import { ru } from "date-fns/locale";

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
  const now = new Date();
  const inPeriod = addDays(now, days);
  const scope = companyIdFilter(session.user);

  const [calRows, certRows] = await Promise.all([
    prisma.calibration.findMany({
      where: {
        device: scope,
        expiryDate: { lte: inPeriod },
      },
      include: {
        device: {
          select: {
            name: true,
            serialNumber: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 500,
    }),
    prisma.certificate.findMany({
      where: {
        engineer: scope,
        expiryDate: { lte: inPeriod },
      },
      include: {
        engineer: {
          select: {
            fullName: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 500,
    }),
  ]);

  const header = [
    ["section", "company", "entity", "secondary", "type", "number", "expiryDate", "status"].join(","),
  ];

  const calibrationLines = calRows.map((row) =>
    [
      "calibration",
      row.device.company?.name ?? "",
      row.device.name,
      row.device.serialNumber,
      "Поверка",
      row.certificateNumber,
      format(row.expiryDate, "dd.MM.yyyy", { locale: ru }),
      calibrationStatusLabel[row.status],
    ]
      .map(escapeCsv)
      .join(",")
  );

  const certificateLines = certRows.map((row) =>
    [
      "certificate",
      row.engineer.company?.name ?? "",
      row.engineer.fullName,
      "",
      row.type,
      row.number,
      format(row.expiryDate, "dd.MM.yyyy", { locale: ru }),
      certificateStatusLabel[row.status],
    ]
      .map(escapeCsv)
      .join(",")
  );

  return new Response([...header, ...calibrationLines, ...certificateLines].join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reports-${days}d.csv"`,
    },
  });
}
