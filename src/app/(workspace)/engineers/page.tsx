import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { EngineersClient } from "@/components/catalog/engineers-client";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function EngineersPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const [rows, companies] = await Promise.all([
    prisma.engineer.findMany({
      where: companyIdFilter(session.user),
      include: {
        company: { select: { name: true } },
        linkedUser: { select: { id: true, email: true, name: true } },
        _count: { select: { certificates: true, laboratoryEngineers: true } },
      },
      orderBy: { fullName: "asc" },
    }),
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
  ]);

  const linkCompanyIds = new Set<string>();
  for (const r of rows) linkCompanyIds.add(r.companyId);
  if (session.user.companyId) linkCompanyIds.add(session.user.companyId);
  for (const c of companies) linkCompanyIds.add(c.id);
  const linkUsersRaw =
    linkCompanyIds.size > 0
      ? await prisma.user.findMany({
          where: { companyId: { in: [...linkCompanyIds] } },
          select: { id: true, email: true, name: true, companyId: true },
          orderBy: { email: "asc" },
        })
      : [];
  const linkUsers = linkUsersRaw.filter(
    (u): u is typeof u & { companyId: string } => u.companyId != null
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Кадры"
        title="Специалисты"
        description="Кадровый реестр, связка с учётными записями и контроль удостоверений специалистов."
        meta={[
          `Карточек: ${rows.length}`,
          `С привязкой: ${rows.filter((row) => !!row.linkedUser).length}`,
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/engineers/development">Компетенции</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports">Контроль сроков</Link>
            </Button>
          </div>
        }
      />
      <EngineersClient
        rows={rows}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
        viewerCompanyId={session.user.companyId ?? undefined}
        linkUsers={linkUsers}
      />
    </div>
  );
}
