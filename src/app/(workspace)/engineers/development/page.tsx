import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { PersonnelDevModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EngineersDevelopmentPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [competencies, trainings, engineers, companies] = await Promise.all([
    prisma.engineerCompetency.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { engineer: { select: { fullName: true } } },
      take: 200,
    }),
    prisma.trainingRecord.findMany({
      where,
      orderBy: { completedAt: "desc" },
      include: { engineer: { select: { fullName: true } } },
      take: 200,
    }),
    prisma.engineer.findMany({
      where,
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/engineers" className="text-sm text-slate-500 hover:text-slate-800">
          ← Специалисты
        </Link>
      </div>
      <PageHeader
        eyebrow="Персонал"
        title="Компетенции и обучение"
        description="Матрица навыков и журнал обучения для аккредитации и внутреннего контроля."
      />
      <PersonnelDevModuleClient
        competencies={competencies.map((c) => ({
          id: c.id,
          skillLabel: c.skillLabel,
          level: c.level,
          validUntil: c.validUntil?.toISOString() ?? null,
          engineer: c.engineer,
        }))}
        trainings={trainings.map((t) => ({
          id: t.id,
          title: t.title,
          completedAt: t.completedAt.toISOString(),
          expiresAt: t.expiresAt?.toISOString() ?? null,
          engineer: t.engineer,
        }))}
        engineers={engineers}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
