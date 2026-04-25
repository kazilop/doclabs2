import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canViewCompanyData } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { DeviceDetailClient } from "@/components/catalog/device-detail-client";
import { MovementTimeline } from "@/components/catalog/movement-timeline";

export const dynamic = "force-dynamic";

export default async function DeviceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const device = await prisma.device.findUnique({
    where: { id },
    include: {
      company: { select: { name: true } },
      calibrations: { orderBy: { date: "desc" } },
      laboratoryDevices: {
        include: { laboratory: { select: { id: true, name: true } } },
        orderBy: { attachedAt: "desc" },
      },
      engineerDeviceAssignments: {
        include: { engineer: { select: { id: true, fullName: true } } },
        orderBy: { issuedAt: "desc" },
      },
      movementLogs: {
        orderBy: { date: "desc" },
        take: 30,
        include: { user: { select: { name: true, email: true } } },
      },
    },
  });
  if (!device) notFound();
  if (!canViewCompanyData(session.user, device.companyId)) notFound();

  const [companies, pickEngineers] = await Promise.all([
    session.user.role === "SUPER_ADMIN" && !session.user.companyId
      ? prisma.company.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } })
      : Promise.resolve([] as { id: string; name: string }[]),
    prisma.engineer.findMany({
      where: { companyId: device.companyId },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  const calibrations = device.calibrations.map((c) => ({
    id: c.id,
    date: c.date.toISOString(),
    expiryDate: c.expiryDate.toISOString(),
    certificateNumber: c.certificateNumber,
    fileUrl: c.fileUrl,
    status: c.status,
  }));

  const linkedLabs = device.laboratoryDevices.map((ld) => ({
    id: ld.laboratory.id,
    name: ld.laboratory.name,
  }));

  const assignments = device.engineerDeviceAssignments.map((a) => ({
    id: a.id,
    engineerId: a.engineerId,
    engineerName: a.engineer.fullName,
    issuedAt: a.issuedAt.toISOString(),
    returnedAt: a.returnedAt ? a.returnedAt.toISOString() : null,
    comment: a.comment,
  }));

  const movements = device.movementLogs.map((m) => ({
    id: m.id,
    action: m.action,
    date: m.date.toISOString(),
    note: m.comment,
    targetName: m.targetLabel,
    targetType: m.targetType,
    actorName: m.user?.name ?? m.user?.email ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/devices" className="text-sm text-slate-500 hover:text-slate-800">
          ← К реестру средств измерения
        </Link>
      </div>
      <DeviceDetailClient
        deviceId={device.id}
        device={{
          name: device.name,
          model: device.model,
          serialNumber: device.serialNumber,
          manufacturer: device.manufacturer,
          type: device.type,
          manufactureYear: device.manufactureYear,
          criticality: device.criticality,
          blockedFromUse: device.blockedFromUse,
          warrantyUntil: device.warrantyUntil?.toISOString() ?? null,
          firmwareVersion: device.firmwareVersion,
          storageConditionsNote: device.storageConditionsNote,
          photoUrl: device.photoUrl,
          status: device.status,
          companyId: device.companyId,
          company: device.company,
        }}
        calibrations={calibrations}
        assignments={assignments}
        pickEngineers={pickEngineers}
        linkedLabs={linkedLabs}
        canManage={canManageCatalog(session.user)}
        companies={companies}
        userHasCompany={!!session.user.companyId}
      />
      {movements.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">История движений</h3>
          <MovementTimeline movements={movements} />
        </div>
      )}
    </div>
  );
}
