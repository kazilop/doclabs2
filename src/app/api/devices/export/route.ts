import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  ACTIVE: "Активен",
  PRESERVED: "Законсервирован",
  RENTED: "В аренде",
  IN_REPAIR: "На ремонте",
  RETIRED: "Списан",
};

const calStatusLabels: Record<string, string> = {
  VALID: "Действует",
  EXPIRING: "Истекает",
  EXPIRED: "Просрочена",
};

const critLabels: Record<string, string> = {
  LOW: "Низкая",
  MEDIUM: "Средняя",
  HIGH: "Высокая",
  CRITICAL: "Критическая",
};

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const devices = await prisma.device.findMany({
    where: companyIdFilter(session.user),
    include: {
      company: { select: { name: true } },
      calibrations: { orderBy: { expiryDate: "desc" }, take: 1 },
    },
    orderBy: { name: "asc" },
  });

  const rows = devices.map((d) => {
    const cal = d.calibrations[0];
    return {
      "Наименование": d.name,
      "Модель": d.model ?? "",
      "Серийный номер": d.serialNumber,
      "Производитель": d.manufacturer ?? "",
      "Тип": d.type ?? "",
      "Год выпуска": d.manufactureYear ?? "",
      "Статус": statusLabels[d.status] ?? d.status,
      "Критичность": critLabels[d.criticality] ?? d.criticality,
      "Заблокирован": d.blockedFromUse ? "Да" : "Нет",
      "Дата поверки (до)": cal
        ? format(cal.expiryDate, "dd.MM.yyyy", { locale: ru })
        : "",
      "Статус поверки": cal ? (calStatusLabels[cal.status] ?? cal.status) : "Нет поверки",
      "Плановое ТО": d.nextMaintenanceDate
        ? format(d.nextMaintenanceDate, "dd.MM.yyyy", { locale: ru })
        : "",
      "Компания": d.company?.name ?? "",
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Реестр СИ");

  /* Column widths */
  ws["!cols"] = [
    { wch: 30 }, { wch: 20 }, { wch: 18 }, { wch: 22 }, { wch: 18 },
    { wch: 10 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 18 },
    { wch: 18 }, { wch: 16 }, { wch: 22 },
  ];

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="devices-registry-${format(new Date(), "yyyy-MM-dd")}.xlsx"`,
    },
  });
}
