import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { SuppliersModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function QualitySuppliersPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, companies] = await Promise.all([
    prisma.supplier.findMany({
      where,
      orderBy: { name: "asc" },
      take: 300,
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/quality" className="text-sm text-slate-500 hover:text-slate-800">
          ← Качество
        </Link>
      </div>
      <PageHeader
        eyebrow="Качество"
        title="Поставщики и подрядчики"
        description="Внешние организации: поверка, калибровка, услуги."
      />
      <SuppliersModuleClient
        rows={rows.map((r) => ({ id: r.id, name: r.name, serviceType: r.serviceType }))}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
