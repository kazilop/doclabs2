import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { TicketsModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DevicesMaintenancePage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, devices, companies] = await Promise.all([
    prisma.equipmentTicket.findMany({
      where,
      orderBy: { openedAt: "desc" },
      include: { device: { select: { name: true, serialNumber: true } } },
      take: 200,
    }),
    prisma.device.findMany({
      where,
      select: { id: true, name: true, serialNumber: true },
      orderBy: { name: "asc" },
      take: 500,
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/devices" className="text-sm text-slate-500 hover:text-slate-800">
          ← Средства измерения
        </Link>
      </div>
      <PageHeader
        eyebrow="Оборудование"
        title="Ремонт и неисправности"
        description="Заявки по СИ: диагностика, ремонт, вывод из эксплуатации до устранения."
      />
      <TicketsModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          title: r.title,
          status: r.status,
          device: r.device,
        }))}
        devices={devices.map((d) => ({
          id: d.id,
          label: `${d.name} (${d.serialNumber})`,
        }))}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
