import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { LaboratoriesClient } from "@/components/catalog/laboratories-client";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LaboratoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const [rows, companies] = await Promise.all([
    prisma.laboratory.findMany({
      where: companyIdFilter(session.user),
      include: {
        company: { select: { name: true } },
        _count: { select: { laboratoryDevices: true, laboratoryEngineers: true } },
      },
      orderBy: { name: "asc" },
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  const canManage = canManageCatalog(session.user);
  const userHasCompany = !!session.user.companyId;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Структура"
        title="Лаборатории"
        description="Лаборатории компании, закреплённые ресурсы и паспорт лаборатории с экспортом в PDF и Word."
        meta={[
          `Лабораторий: ${rows.length}`,
          canManage ? "Можно управлять составом" : "Только просмотр",
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/laboratories/methods">Методики</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/laboratories/environment">Среда</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/activity">Журнал</Link>
            </Button>
          </div>
        }
      />
      <LaboratoriesClient
        rows={rows}
        canManage={canManage}
        companies={companies}
        userHasCompany={userHasCompany}
      />
    </div>
  );
}
