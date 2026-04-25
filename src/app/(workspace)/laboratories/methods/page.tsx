import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { LabMethodsModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function LabMethodsPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, labs, companies] = await Promise.all([
    prisma.labMethod.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { laboratory: { select: { name: true } } },
      take: 300,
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
        title="Методики и области"
        description="Реестр методик, привязанных к лабораториям (код, версия)."
      />
      <LabMethodsModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          code: r.code,
          title: r.title,
          version: r.version,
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
