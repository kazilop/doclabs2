import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { subDays } from "date-fns";
import Link from "next/link";
import { AdminPanelClient } from "@/components/admin/admin-panel-client";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const now = new Date();
  const [expiredCalibrations, expiredCertificates, movementsMonth, companiesRaw, usersRaw] =
    await Promise.all([
      prisma.calibration.count({
        where: { OR: [{ status: "EXPIRED" }, { expiryDate: { lt: now } }] },
      }),
      prisma.certificate.count({
        where: { OR: [{ status: "EXPIRED" }, { expiryDate: { lt: now } }] },
      }),
      prisma.movementLog.count({
        where: { date: { gte: subDays(now, 30) } },
      }),
      prisma.company.findMany({
        orderBy: { name: "asc" },
        include: {
          documentProfile: true,
          _count: {
            select: {
              users: true,
              devices: true,
              laboratories: true,
              engineers: true,
            },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { email: "asc" },
        include: { company: { select: { id: true, name: true } } },
      }),
    ]);

  const totalUsers = usersRaw.length;

  const companies = companiesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    legalName: c.legalName,
    inn: c.inn,
    kpp: c.kpp,
    ogrn: c.documentProfile?.ogrn ?? null,
    email: c.email,
    phone: c.phone,
    website: c.documentProfile?.website ?? null,
    legalAddress: c.documentProfile?.legalAddress ?? null,
    postalAddress: c.documentProfile?.postalAddress ?? null,
    headName: c.documentProfile?.headName ?? null,
    headPosition: c.documentProfile?.headPosition ?? null,
    signatoryName: c.documentProfile?.signatoryName ?? null,
    signatoryPosition: c.documentProfile?.signatoryPosition ?? null,
    servicePlan: c.servicePlan,
    maxLaboratories: c.maxLaboratories,
    maxDevices: c.maxDevices,
    maxEngineers: c.maxEngineers,
    enabledLabTypesCsv: c.enabledLabTypesCsv,
    updatedAt: c.updatedAt.toISOString(),
    _count: c._count,
  }));

  const users = usersRaw.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    companyId: u.companyId,
    isActive: u.isActive,
    company: u.company,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Платформа"
        title="Администрирование"
        description="Управление компаниями, пользователями, лимитами и доступами по всей платформе."
        meta={[
          `Компаний: ${companies.length}`,
          `Пользователей: ${totalUsers}`,
          `Событий за 30 дн.: ${movementsMonth}`,
        ]}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">На dashboard</Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="surface-card rounded-3xl border-amber-200 bg-amber-50/50">
          <CardHeader className="pb-2">
            <CardDescription>Просроченные поверки</CardDescription>
            <CardTitle className="text-2xl tabular-nums text-amber-950">{expiredCalibrations}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs">
            <Link href="/reports" className="text-blue-700 hover:underline">
              Смотреть в отчётах →
            </Link>
          </CardContent>
        </Card>
        <Card className="surface-card rounded-3xl border-amber-200 bg-amber-50/50">
          <CardHeader className="pb-2">
            <CardDescription>Просроченные удостоверения</CardDescription>
            <CardTitle className="text-2xl tabular-nums text-amber-950">{expiredCertificates}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs">
            <Link href="/reports" className="text-blue-700 hover:underline">
              Смотреть в отчётах →
            </Link>
          </CardContent>
        </Card>
        <Card className="surface-card rounded-3xl border-slate-200">
          <CardHeader className="pb-2">
            <CardDescription>События за 30 дней</CardDescription>
            <CardTitle className="text-2xl tabular-nums">{movementsMonth}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 text-xs">
            <Link href="/activity" className="text-blue-700 hover:underline">
              Журнал движений →
            </Link>
          </CardContent>
        </Card>
      </div>

      <AdminPanelClient companies={companies} users={users} />
    </div>
  );
}
