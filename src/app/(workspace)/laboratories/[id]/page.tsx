import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canViewCompanyData } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { LaboratoryDetailClient } from "@/components/catalog/laboratory-detail-client";

export const dynamic = "force-dynamic";

export default async function LaboratoryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const lab = await prisma.laboratory.findUnique({
    where: { id },
    include: {
      company: { select: { name: true } },
      laboratoryDevices: {
        include: {
          device: {
            select: { id: true, name: true, serialNumber: true },
            include: { calibrations: { orderBy: { expiryDate: "desc" }, take: 1 } },
          },
        },
        orderBy: { attachedAt: "desc" },
      },
      laboratoryEngineers: {
        include: { engineer: { select: { id: true, fullName: true } } },
        orderBy: { attachedAt: "desc" },
      },
    },
  });
  if (!lab) notFound();
  if (!canViewCompanyData(session.user, lab.companyId)) notFound();

  const attachedDeviceIds = lab.laboratoryDevices.map((x) => x.deviceId);
  const attachedEngineerIds = lab.laboratoryEngineers.map((x) => x.engineerId);

  const [availableDevices, availableEngineers] = await Promise.all([
    prisma.device.findMany({
      where: {
        companyId: lab.companyId,
        ...(attachedDeviceIds.length > 0 ? { id: { notIn: attachedDeviceIds } } : {}),
      },
      select: { id: true, name: true, serialNumber: true },
      orderBy: { name: "asc" },
    }),
    prisma.engineer.findMany({
      where: {
        companyId: lab.companyId,
        ...(attachedEngineerIds.length > 0 ? { id: { notIn: attachedEngineerIds } } : {}),
      },
      select: { id: true, fullName: true },
      orderBy: { fullName: "asc" },
    }),
  ]);

  const devices = lab.laboratoryDevices.map((ld) => ({
    deviceId: ld.deviceId,
    name: ld.device.name,
    serialNumber: ld.device.serialNumber,
  }));

  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  let expiredDevicesCount = 0;
  let expiringDevicesCount = 0;
  for (const ld of lab.laboratoryDevices) {
    const cal = ld.device.calibrations[0];
    if (!cal) continue;
    if (cal.status === "EXPIRED" || cal.expiryDate < now) expiredDevicesCount++;
    else if (cal.expiryDate <= in30) expiringDevicesCount++;
  }

  const engineers = lab.laboratoryEngineers.map((le) => ({
    engineerId: le.engineerId,
    fullName: le.engineer.fullName,
  }));

  const engPick = availableEngineers.map((e) => ({ id: e.id, name: e.fullName }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/laboratories" className="text-sm text-slate-500 hover:text-slate-800">
          ← К списку лабораторий
        </Link>
      </div>
      <LaboratoryDetailClient
        laboratoryId={lab.id}
        lab={{
          name: lab.name,
          type: lab.type,
          customTypeName: lab.customTypeName,
          location: lab.location,
          accreditationExpiresAt: lab.accreditationExpiresAt?.toISOString() ?? null,
          company: lab.company,
        }}
        devices={devices}
        engineers={engineers}
        availableDevices={availableDevices}
        availableEngineers={engPick}
        canManage={canManageCatalog(session.user)}
        expiredDevicesCount={expiredDevicesCount}
        expiringDevicesCount={expiringDevicesCount}
      />
    </div>
  );
}
