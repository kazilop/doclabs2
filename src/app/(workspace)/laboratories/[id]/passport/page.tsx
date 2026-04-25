import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/app/page-header";
import { LaboratoryPassportEditor } from "@/components/catalog/laboratory-passport-editor";
import { Button } from "@/components/ui/button";
import { canManageCatalog } from "@/lib/server/guard";
import { getLaboratoryPassportData } from "@/lib/server/laboratory-passport-data";

export const dynamic = "force-dynamic";

function toDateInput(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

export default async function LaboratoryPassportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const passport = await getLaboratoryPassportData(session.user, id);
  if (!passport) notFound();

  const canManage = canManageCatalog(session.user);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Паспорт лаборатории"
        title={passport.laboratory.name}
        description="Редактирование паспортных данных лаборатории, контроль заполненности и экспорт в PDF/Word."
        meta={[
          `Профиль: ${passport.profileLabel}`,
          `Готовность: ${passport.completionPercent}%`,
          `СИ: ${passport.devices.length}, специалисты: ${passport.engineers.length}`,
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/laboratories/${passport.laboratory.id}`}>Карточка лаборатории</Link>
            </Button>
          </div>
        }
      />

      <LaboratoryPassportEditor
        laboratoryId={passport.laboratory.id}
        canManage={canManage}
        completionPercent={passport.completionPercent}
        missingFields={passport.missingFields}
        warnings={passport.warnings}
        stats={{ devices: passport.devices.length, engineers: passport.engineers.length }}
        company={passport.company}
        initial={{
          id: passport.laboratory.id,
          companyId: passport.company.id,
          name: passport.laboratory.name,
          type: passport.laboratory.type,
          passportProfile: passport.laboratory.passportProfile,
          customTypeName: passport.laboratory.customTypeName ?? "",
          location: passport.laboratory.location ?? "",
          labCode: passport.laboratory.labCode ?? "",
          departmentName: passport.laboratory.departmentName ?? "",
          headName: passport.laboratory.headName ?? "",
          headPosition: passport.laboratory.headPosition ?? "",
          responsibleName: passport.laboratory.responsibleName ?? "",
          responsiblePosition: passport.laboratory.responsiblePosition ?? "",
          createdBasis: passport.laboratory.createdBasis ?? "",
          scopeDescription: passport.laboratory.scopeDescription ?? "",
          methodsAndStandards: passport.laboratory.methodsAndStandards ?? "",
          roomsSummary: passport.laboratory.roomsSummary ?? "",
          environmentConditions: passport.laboratory.environmentConditions ?? "",
          equipmentNotes: passport.laboratory.equipmentNotes ?? "",
          qualityDocuments: passport.laboratory.qualityDocuments ?? "",
          registrationNumber: passport.laboratory.registrationNumber ?? "",
          registrationIssuedBy: passport.laboratory.registrationIssuedBy ?? "",
          registrationIssuedAt: toDateInput(passport.laboratory.registrationIssuedAt),
          registrationValidUntil: toDateInput(passport.laboratory.registrationValidUntil),
          approvedAt: toDateInput(passport.laboratory.approvedAt),
          passportVersion: passport.laboratory.passportVersion ?? "",
          notes: passport.laboratory.notes ?? "",
        }}
      />
    </div>
  );
}
