import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { ScheduleModuleClient } from "@/components/enterprise/module-clients";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, companies] = await Promise.all([
    prisma.scheduledEvent.findMany({
      where,
      orderBy: { dueDate: "asc" },
      take: 300,
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Планирование"
        title="План и сроки"
        description="Единый календарь контроля: поверки, обучение, пересмотр документов и другие события (тип задаётся вручную)."
      />
      <ScheduleModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          title: r.title,
          dueDate: r.dueDate.toISOString(),
          isDone: r.isDone,
          eventType: r.eventType,
        }))}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
