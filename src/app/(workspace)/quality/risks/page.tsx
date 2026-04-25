import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { RisksModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function QualityRisksPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, labs, devices, companies] = await Promise.all([
    prisma.riskEntry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        laboratory: { select: { name: true } },
        device: { select: { name: true, serialNumber: true } },
      },
      take: 200,
    }),
    prisma.laboratory.findMany({
      where,
      select: { id: true, name: true },
      orderBy: { name: "asc" },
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
        <Link href="/quality" className="text-sm text-slate-500 hover:text-slate-800">
          ← Качество
        </Link>
      </div>
      <PageHeader
        eyebrow="Качество"
        title="Реестр рисков"
        description="Идентификация рисков по лабораториям и критичному оборудованию."
      />
      <RisksModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          title: r.title,
          severity: r.severity,
          status: r.status,
          laboratory: r.laboratory,
          device: r.device,
        }))}
        labs={labs}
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
