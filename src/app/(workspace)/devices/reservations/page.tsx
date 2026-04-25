import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { companyIdFilter } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { PageHeader } from "@/components/app/page-header";
import { ReservationsModuleClient } from "@/components/enterprise/module-clients";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DeviceReservationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  const where = companyIdFilter(session.user);
  const [rows, devices, engineers, companies] = await Promise.all([
    prisma.instrumentReservation.findMany({
      where,
      orderBy: { startAt: "desc" },
      include: {
        device: { select: { name: true } },
        engineer: { select: { fullName: true } },
      },
      take: 200,
    }),
    prisma.device.findMany({
      where,
      select: { id: true, name: true, serialNumber: true },
      orderBy: { name: "asc" },
      take: 500,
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
        <Link href="/devices" className="text-sm text-slate-500 hover:text-slate-800">
          ← Средства измерения
        </Link>
      </div>
      <PageHeader
        eyebrow="Оборудование"
        title="Бронирование СИ"
        description="Резервирование приборов на период для работ или поверки."
      />
      <ReservationsModuleClient
        rows={rows.map((r) => ({
          id: r.id,
          startAt: r.startAt.toISOString(),
          endAt: r.endAt.toISOString(),
          purpose: r.purpose,
          device: r.device,
          engineer: r.engineer,
        }))}
        devices={devices.map((d) => ({
          id: d.id,
          label: `${d.name} (${d.serialNumber})`,
        }))}
        engineers={engineers}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
    </div>
  );
}
