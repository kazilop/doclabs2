import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canViewCompanyData } from "@/lib/access";
import { canManageCatalog } from "@/lib/server/guard";
import { EngineerDetailClient } from "@/components/catalog/engineer-detail-client";
import { CompetencyRadar } from "@/components/catalog/competency-radar";

export const dynamic = "force-dynamic";

export default async function EngineerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const engineer = await prisma.engineer.findUnique({
    where: { id },
    include: {
      company: { select: { name: true } },
      linkedUser: { select: { email: true, name: true } },
      certificates: { orderBy: { expiryDate: "asc" } },
      laboratoryEngineers: {
        include: { laboratory: { select: { id: true, name: true } } },
      },
      engineerDeviceAssignments: {
        include: { device: { select: { id: true, name: true, serialNumber: true } } },
        orderBy: { issuedAt: "desc" },
      },
      competencies: true,
    },
  });
  if (!engineer) notFound();
  if (!canViewCompanyData(session.user, engineer.companyId)) notFound();

  const certificates = engineer.certificates.map((c) => ({
    id: c.id,
    type: c.type,
    number: c.number,
    issueDate: c.issueDate.toISOString(),
    expiryDate: c.expiryDate.toISOString(),
    fileUrl: c.fileUrl,
    status: c.status,
  }));

  const linkedLabs = engineer.laboratoryEngineers.map((le) => ({
    id: le.laboratory.id,
    name: le.laboratory.name,
  }));

  const heldDeviceIds = await prisma.engineerDeviceAssignment.findMany({
    where: { companyId: engineer.companyId, returnedAt: null },
    select: { deviceId: true },
  });
  const busyIds = heldDeviceIds.map((h) => h.deviceId);

  const pickDevices = await prisma.device.findMany({
    where: {
      companyId: engineer.companyId,
      ...(busyIds.length > 0 ? { id: { notIn: busyIds } } : {}),
    },
    select: { id: true, name: true, serialNumber: true },
    orderBy: { name: "asc" },
  });

  const deviceAssignments = engineer.engineerDeviceAssignments.map((a) => ({
    id: a.id,
    deviceId: a.deviceId,
    deviceName: a.device.name,
    serialNumber: a.device.serialNumber,
    issuedAt: a.issuedAt.toISOString(),
    returnedAt: a.returnedAt ? a.returnedAt.toISOString() : null,
    comment: a.comment,
  }));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/engineers" className="text-sm text-slate-500 hover:text-slate-800">
          ← К списку специалистов
        </Link>
      </div>
      <EngineerDetailClient
        engineerId={engineer.id}
        engineer={{
          fullName: engineer.fullName,
          position: engineer.position,
          email: engineer.email,
          phone: engineer.phone,
          photoUrl: engineer.photoUrl,
          company: engineer.company,
          linkedUser: engineer.linkedUser,
        }}
        certificates={certificates}
        deviceAssignments={deviceAssignments}
        pickDevices={pickDevices}
        linkedLabs={linkedLabs}
        canManage={canManageCatalog(session.user)}
      />
      {engineer.competencies.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Матрица компетенций</h3>
          <CompetencyRadar
            competencies={engineer.competencies.map((c) => ({
              subject: c.skillLabel,
              level: c.level === "TRAINED" ? 1 : c.level === "AUTHORIZED" ? 2 : 3,
              fullMark: 3,
            }))}
          />
        </div>
      )}
    </div>
  );
}
