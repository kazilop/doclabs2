import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { DevicesTableClient } from "@/components/catalog/devices-table-client";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DevicesPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const [rows, companies] = await Promise.all([
    prisma.device.findMany({
      where: companyIdFilter(session.user),
      include: {
        company: { select: { name: true } },
        calibrations: { orderBy: { expiryDate: "desc" }, take: 1 },
      },
      orderBy: { name: "asc" },
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  const serialized = rows.map((d) => ({
    id: d.id,
    name: d.name,
    model: d.model,
    serialNumber: d.serialNumber,
    manufacturer: d.manufacturer,
    type: d.type,
    manufactureYear: d.manufactureYear,
    criticality: d.criticality,
    blockedFromUse: d.blockedFromUse,
    warrantyUntil: d.warrantyUntil?.toISOString() ?? null,
    firmwareVersion: d.firmwareVersion,
    storageConditionsNote: d.storageConditionsNote,
    photoUrl: d.photoUrl ?? null,
    status: d.status,
    companyId: d.companyId,
    company: d.company,
    calibrations: d.calibrations.map((c) => ({
      expiryDate: c.expiryDate.toISOString(),
      status: c.status,
    })),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Реестр"
        title="Средства измерения"
        description="Реестр КИП, статусы эксплуатации и контроль сроков поверки по всей доступной области данных."
        meta={[
          `Записей: ${serialized.length}`,
          canManageCatalog(session.user) ? "Можно редактировать" : "Только просмотр",
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/devices/maintenance">Ремонт</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/devices/reservations">Бронь СИ</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports">Отчёты</Link>
            </Button>
          </div>
        }
      />
      <DevicesTableClient
        rows={serialized}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
