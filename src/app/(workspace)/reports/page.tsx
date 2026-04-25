import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter, isSuperAdminWithoutCompany } from "@/lib/access";
import { addDays, format } from "date-fns";
import { ru } from "date-fns/locale";
import { calibrationStatusLabel, certificateStatusLabel, deviceStatusLabel } from "@/lib/labels";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const PERIODS = [7, 30, 90, 180] as const;

function parseDays(raw: string | string[] | undefined): number {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return PERIODS.includes(value as (typeof PERIODS)[number]) ? value : 30;
}

function statusVariant(status: "VALID" | "EXPIRING" | "EXPIRED") {
  if (status === "EXPIRED") return "destructive" as const;
  if (status === "EXPIRING") return "warning" as const;
  return "success" as const;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string | string[] }>;
}) {
  const params = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const user = session.user;
  const now = new Date();
  const selectedDays = parseDays(params.days);
  const inPeriod = addDays(now, selectedDays);
  const scope = companyIdFilter(user);

  const [calRows, certRows, calExpired, certExpired, byStatus] = await Promise.all([
    prisma.calibration.findMany({
      where: {
        device: scope,
        expiryDate: { lte: inPeriod, gte: now },
        status: { not: "EXPIRED" },
      },
      include: {
        device: {
          select: {
            id: true,
            name: true,
            serialNumber: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 100,
    }),
    prisma.certificate.findMany({
      where: {
        engineer: scope,
        expiryDate: { lte: inPeriod, gte: now },
        status: { not: "EXPIRED" },
      },
      include: {
        engineer: {
          select: {
            id: true,
            fullName: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 100,
    }),
    prisma.calibration.findMany({
      where: {
        device: scope,
        OR: [{ status: "EXPIRED" as const }, { expiryDate: { lt: now } }],
      },
      include: {
        device: {
          select: {
            id: true,
            name: true,
            serialNumber: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 100,
    }),
    prisma.certificate.findMany({
      where: {
        engineer: scope,
        OR: [{ status: "EXPIRED" as const }, { expiryDate: { lt: now } }],
      },
      include: {
        engineer: {
          select: {
            id: true,
            fullName: true,
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { expiryDate: "asc" },
      take: 100,
    }),
    prisma.device.groupBy({
      by: ["status"],
      where: scope,
      _count: { _all: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Аналитика"
        title="Отчёты"
        description={
          isSuperAdminWithoutCompany(user)
            ? "Сроки поверок и удостоверений по всем компаниям. Выберите окно контроля и экспортируйте сводку."
            : "Сроки поверок средств измерения и удостоверений специалистов по вашей области доступа."
        }
        meta={[
          `Окно контроля: ${selectedDays} дн.`,
          `Поверок в окне: ${calRows.length}`,
          `Удостоверений в окне: ${certRows.length}`,
        ]}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/api/reports/export?days=${selectedDays}`}>Экспорт CSV</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/activity">Журнал движений</Link>
            </Button>
          </>
        }
      />

      <div className="surface-card flex flex-wrap gap-2 rounded-3xl p-3">
        {PERIODS.map((days) => (
          <Button key={days} variant={days === selectedDays ? "default" : "outline"} size="sm" asChild>
            <Link href={`/reports?days=${days}`}>Окно {days} дн.</Link>
          </Button>
        ))}
      </div>

      <Card className="surface-card rounded-3xl">
        <CardHeader>
          <CardTitle className="text-base">Средства измерения по статусам</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {byStatus.map((row) => (
            <Badge key={row.status} variant="secondary" className="text-sm">
              {deviceStatusLabel[row.status]}: {row._count._all}
            </Badge>
          ))}
          {byStatus.length === 0 && <p className="text-sm text-slate-500">Нет данных</p>}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="section-title text-lg font-semibold text-slate-900">
          Поверки (до {format(inPeriod, "d MMM yyyy", { locale: ru })})
        </h2>
        {calRows.length === 0 ? (
          <p className="text-sm text-slate-500">Нет записей в выбранном окне</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="sticky top-0">
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                  <th className="px-4 py-2 font-medium">СИ</th>
                  <th className="px-4 py-2 font-medium hidden md:table-cell">Компания</th>
                  <th className="px-4 py-2 font-medium">Истекает</th>
                  <th className="px-4 py-2 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody>
                {calRows.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      <Link
                        href={`/devices/${c.device.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {c.device.name}
                      </Link>
                      <span className="block text-xs text-slate-500 font-mono">{c.device.serialNumber}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-600 hidden md:table-cell">
                      {c.device.company?.name ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </td>
                    <td className="px-4 py-2">
                      <Badge variant={statusVariant(c.status)}>{calibrationStatusLabel[c.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="section-title text-lg font-semibold text-slate-900">
          Удостоверения (до {format(inPeriod, "d MMM yyyy", { locale: ru })})
        </h2>
        {certRows.length === 0 ? (
          <p className="text-sm text-slate-500">Нет записей в выбранном окне</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="sticky top-0">
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                  <th className="px-4 py-2 font-medium">Специалист</th>
                  <th className="px-4 py-2 font-medium hidden md:table-cell">Компания</th>
                  <th className="px-4 py-2 font-medium">Тип / №</th>
                  <th className="px-4 py-2 font-medium">Истекает</th>
                  <th className="px-4 py-2 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody>
                {certRows.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      <Link
                        href={`/engineers/${c.engineer.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {c.engineer.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-slate-600 hidden md:table-cell">
                      {c.engineer.company?.name ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {c.type}
                      <span className="block text-xs font-mono">{c.number}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </td>
                    <td className="px-4 py-2">
                      <Badge variant={statusVariant(c.status)}>{certificateStatusLabel[c.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Просроченные поверки</h2>
        {calExpired.length === 0 ? (
          <p className="text-sm text-slate-500">Нет просроченных записей</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-red-50 text-left text-slate-600">
                  <th className="px-4 py-2 font-medium">СИ</th>
                  <th className="px-4 py-2 font-medium hidden md:table-cell">Компания</th>
                  <th className="px-4 py-2 font-medium">Истекло</th>
                  <th className="px-4 py-2 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody>
                {calExpired.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      <Link
                        href={`/devices/${c.device.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {c.device.name}
                      </Link>
                      <span className="block text-xs text-slate-500 font-mono">{c.device.serialNumber}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-600 hidden md:table-cell">
                      {c.device.company?.name ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </td>
                    <td className="px-4 py-2">
                      <Badge variant="destructive">{calibrationStatusLabel[c.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Просроченные удостоверения</h2>
        {certExpired.length === 0 ? (
          <p className="text-sm text-slate-500">Нет просроченных записей</p>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-red-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-red-50 text-left text-slate-600">
                  <th className="px-4 py-2 font-medium">Специалист</th>
                  <th className="px-4 py-2 font-medium hidden md:table-cell">Компания</th>
                  <th className="px-4 py-2 font-medium">Тип / №</th>
                  <th className="px-4 py-2 font-medium">Истекло</th>
                  <th className="px-4 py-2 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody>
                {certExpired.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      <Link
                        href={`/engineers/${c.engineer.id}`}
                        className="font-medium text-slate-900 hover:underline"
                      >
                        {c.engineer.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-2 text-slate-600 hidden md:table-cell">
                      {c.engineer.company?.name ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {c.type}
                      <span className="block text-xs font-mono">{c.number}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {format(c.expiryDate, "d MMM yyyy", { locale: ru })}
                    </td>
                    <td className="px-4 py-2">
                      <Badge variant="destructive">{certificateStatusLabel[c.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
