import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { EnvLogsModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LabEnvironmentPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, labs, companies] = await Promise.all([
    prisma.labEnvironmentalLog.findMany({
      where,
      orderBy: { recordedAt: "desc" },
      include: { laboratory: { select: { name: true } } },
      take: 200,
    }),
    prisma.laboratory.findMany({
      where,
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/laboratories" className="text-sm text-slate-500 hover:text-slate-800">
          ← Лаборатории
        </Link>
      </div>
      <PageHeader
        eyebrow="Лаборатории"
        title="Условия среды"
        description="Журнал температуры, влажности и примечаний по помещениям."
      />
      <EnvLogsModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          recordedAt: r.recordedAt.toISOString(),
          temperature: r.temperature,
          humidity: r.humidity,
          note: r.note,
          laboratory: r.laboratory,
        }))}
        labs={labs}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
