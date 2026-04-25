import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter, isSuperAdminWithoutCompany } from "@/lib/access";
import type { MovementAction, Prisma } from "@prisma/client";
import { format, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import { movementActionLabel } from "@/lib/labels";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const PERIODS = [7, 30, 90, 180] as const;

function parseDays(raw: string | string[] | undefined): number {
  const value = Number(Array.isArray(raw) ? raw[0] : raw);
  return PERIODS.includes(value as (typeof PERIODS)[number]) ? value : 30;
}

function parseAction(raw: string | string[] | undefined): MovementAction | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && value in movementActionLabel ? (value as MovementAction) : undefined;
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string | string[]; action?: string | string[] }>;
}) {
  const params = await searchParams;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const user = session.user;
  const selectedDays = parseDays(params.days);
  const selectedAction = parseAction(params.action);
  const tenant = companyIdFilter(user);
  const logWhere: Prisma.MovementLogWhereInput =
    "companyId" in tenant
      ? { companyId: tenant.companyId, date: { gte: subDays(new Date(), selectedDays) }, action: selectedAction }
      : { date: { gte: subDays(new Date(), selectedDays) }, action: selectedAction };

  const logs = await prisma.movementLog.findMany({
    where: logWhere,
    include: {
      device: { select: { id: true, name: true, serialNumber: true } },
      user: { select: { name: true, email: true } },
      company: { select: { name: true } },
    },
    orderBy: { date: "desc" },
    take: 250,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Операции"
        title="Журнал движений"
        description={
          isSuperAdminWithoutCompany(user)
            ? "Выдачи, возвраты и смены статусов средств измерения по всем компаниям."
            : "События по средствам измерения в вашей области доступа."
        }
        meta={[
          `Период: ${selectedDays} дн.`,
          selectedAction ? `Фильтр: ${movementActionLabel[selectedAction]}` : "Все действия",
          `Записей: ${logs.length}`,
        ]}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/api/activity/export?days=${selectedDays}${selectedAction ? `&action=${selectedAction}` : ""}`}>
                Экспорт CSV
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports">Отчёты</Link>
            </Button>
          </>
        }
      />

      <div className="surface-card flex flex-wrap gap-2 rounded-3xl p-3">
        {PERIODS.map((days) => (
          <Button
            key={days}
            variant={days === selectedDays ? "default" : "outline"}
            size="sm"
            asChild
          >
            <Link href={`/activity?days=${days}${selectedAction ? `&action=${selectedAction}` : ""}`}>{days} дн.</Link>
          </Button>
        ))}
        <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />
        <Button variant={!selectedAction ? "secondary" : "outline"} size="sm" asChild>
          <Link href={`/activity?days=${selectedDays}`}>Все действия</Link>
        </Button>
        {Object.entries(movementActionLabel).map(([key, label]) => (
          <Button
            key={key}
            variant={selectedAction === key ? "secondary" : "outline"}
            size="sm"
            asChild
          >
            <Link href={`/activity?days=${selectedDays}&action=${key}`}>{label}</Link>
          </Button>
        ))}
      </div>

      {logs.length === 0 ? (
        <Card className="border-dashed shadow-sm">
          <CardContent className="py-12 text-center text-slate-500">
            Пока нет записей. Выдача и возврат специалистам фиксируются автоматически.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                  <th className="px-4 py-3 font-medium">Дата</th>
                  <th className="px-4 py-3 font-medium">Действие</th>
                  <th className="px-4 py-3 font-medium">СИ</th>
                  {isSuperAdminWithoutCompany(user) && (
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Компания</th>
                  )}
                  <th className="px-4 py-3 font-medium hidden lg:table-cell">Кому / куда</th>
                  <th className="px-4 py-3 font-medium hidden xl:table-cell">Кто внёс</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {format(row.date, "d MMM yyyy HH:mm", { locale: ru })}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{movementActionLabel[row.action]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/devices/${row.device.id}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {row.device.name}
                      </Link>
                      <span className="block text-xs text-slate-500 font-mono">{row.device.serialNumber}</span>
                    </td>
                    {isSuperAdminWithoutCompany(user) && (
                      <td className="px-4 py-3 text-slate-600 hidden md:table-cell">
                        {row.company?.name ?? "—"}
                      </td>
                    )}
                    <td className="px-4 py-3 text-slate-600 text-xs hidden lg:table-cell">
                      {row.targetLabel ?? row.targetId ?? "—"}
                      {row.comment && (
                        <span className="block text-slate-400 mt-0.5 truncate max-w-[220px]">{row.comment}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs hidden xl:table-cell">
                      {row.user?.name || row.user?.email || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
