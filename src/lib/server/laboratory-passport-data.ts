import { canViewCompanyData, type SessionUserAccess } from "@/lib/access";
import {
  inferPassportProfile,
  passportFieldLabel,
  passportProfileLabel,
  passportRequiredFields,
  type PassportFieldKey,
} from "@/lib/laboratory-passport-profile";
import { prisma } from "@/lib/prisma";

export type LaboratoryPassportDeviceRow = {
  id: string;
  name: string;
  serialNumber: string;
  model: string | null;
  manufacturer: string | null;
  type: string | null;
  status: "ACTIVE" | "PRESERVED" | "RENTED" | "IN_REPAIR" | "RETIRED";
  calibrationDate: string | null;
  calibrationExpiry: string | null;
  calibrationStatus: "VALID" | "EXPIRING" | "EXPIRED" | null;
};

export type LaboratoryPassportEngineerRow = {
  id: string;
  fullName: string;
  position: string | null;
  email: string | null;
  phone: string | null;
  certificateSummary: string | null;
  certificateCount: number;
};

export type LaboratoryPassportData = {
  generatedAt: Date;
  fileSafeName: string;
  company: {
    id: string;
    name: string;
    legalName: string | null;
    inn: string | null;
    kpp: string | null;
    ogrn: string | null;
    email: string | null;
    phone: string | null;
    website: string | null;
    legalAddress: string | null;
    postalAddress: string | null;
    headName: string | null;
    headPosition: string | null;
    signatoryName: string | null;
    signatoryPosition: string | null;
  };
  laboratory: {
    id: string;
    companyId: string;
    name: string;
    type: "LNK" | "ELECTRO_LAB" | "OTHER";
    passportProfile: "UNIVERSAL" | "ETL" | "ACCREDITATION";
    customTypeName: string | null;
    location: string | null;
    labCode: string | null;
    departmentName: string | null;
    headName: string | null;
    headPosition: string | null;
    responsibleName: string | null;
    responsiblePosition: string | null;
    createdBasis: string | null;
    scopeDescription: string | null;
    methodsAndStandards: string | null;
    roomsSummary: string | null;
    environmentConditions: string | null;
    equipmentNotes: string | null;
    qualityDocuments: string | null;
    registrationNumber: string | null;
    registrationIssuedBy: string | null;
    registrationIssuedAt: string | null;
    registrationValidUntil: string | null;
    approvedAt: string | null;
    passportVersion: string | null;
    notes: string | null;
  };
  devices: LaboratoryPassportDeviceRow[];
  engineers: LaboratoryPassportEngineerRow[];
  requiredFields: PassportFieldKey[];
  missingFields: { key: PassportFieldKey; label: string }[];
  completionPercent: number;
  warnings: string[];
  profileLabel: string;
};

function toIso(date: Date | null | undefined) {
  return date ? date.toISOString() : null;
}

export async function getLaboratoryPassportData(
  user: SessionUserAccess,
  laboratoryId: string
): Promise<LaboratoryPassportData | null> {
  const lab = await prisma.laboratory.findUnique({
    where: { id: laboratoryId },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          legalName: true,
          inn: true,
          kpp: true,
          email: true,
          phone: true,
          documentProfile: {
            select: {
              ogrn: true,
              website: true,
              legalAddress: true,
              postalAddress: true,
              headName: true,
              headPosition: true,
              signatoryName: true,
              signatoryPosition: true,
            },
          },
        },
      },
      passport: true,
      laboratoryDevices: {
        orderBy: { attachedAt: "desc" },
        include: {
          device: {
            select: {
              id: true,
              name: true,
              serialNumber: true,
              model: true,
              manufacturer: true,
              type: true,
              status: true,
              calibrations: {
                orderBy: { expiryDate: "desc" },
                take: 1,
                select: { date: true, expiryDate: true, status: true },
              },
            },
          },
        },
      },
      laboratoryEngineers: {
        orderBy: { attachedAt: "desc" },
        include: {
          engineer: {
            select: {
              id: true,
              fullName: true,
              position: true,
              email: true,
              phone: true,
              certificates: {
                orderBy: { expiryDate: "asc" },
                select: { type: true, number: true, expiryDate: true, status: true },
              },
            },
          },
        },
      },
    },
  });

  if (!lab) return null;
  if (!canViewCompanyData(user, lab.companyId)) return null;

  const devices: LaboratoryPassportDeviceRow[] = lab.laboratoryDevices.map(({ device }) => {
    const calibration = device.calibrations[0];
    return {
      id: device.id,
      name: device.name,
      serialNumber: device.serialNumber,
      model: device.model,
      manufacturer: device.manufacturer,
      type: device.type,
      status: device.status,
      calibrationDate: toIso(calibration?.date),
      calibrationExpiry: toIso(calibration?.expiryDate),
      calibrationStatus: calibration?.status ?? null,
    };
  });

  const engineers: LaboratoryPassportEngineerRow[] = lab.laboratoryEngineers.map(({ engineer }) => {
    const activeCertificate = engineer.certificates[0];
    return {
      id: engineer.id,
      fullName: engineer.fullName,
      position: engineer.position,
      email: engineer.email,
      phone: engineer.phone,
      certificateCount: engineer.certificates.length,
      certificateSummary: activeCertificate
        ? `${activeCertificate.type} №${activeCertificate.number} до ${activeCertificate.expiryDate.toLocaleDateString("ru-RU")}`
        : null,
    };
  });

  const laboratory = {
    id: lab.id,
    companyId: lab.companyId,
    name: lab.name,
    type: lab.type,
    passportProfile: lab.passport?.passportProfile ?? inferPassportProfile(lab.type),
    customTypeName: lab.customTypeName,
    location: lab.location,
    labCode: lab.passport?.labCode ?? null,
    departmentName: lab.passport?.departmentName ?? null,
    headName: lab.passport?.headName ?? null,
    headPosition: lab.passport?.headPosition ?? null,
    responsibleName: lab.passport?.responsibleName ?? null,
    responsiblePosition: lab.passport?.responsiblePosition ?? null,
    createdBasis: lab.passport?.createdBasis ?? null,
    scopeDescription: lab.passport?.scopeDescription ?? null,
    methodsAndStandards: lab.passport?.methodsAndStandards ?? null,
    roomsSummary: lab.passport?.roomsSummary ?? null,
    environmentConditions: lab.passport?.environmentConditions ?? null,
    equipmentNotes: lab.passport?.equipmentNotes ?? null,
    qualityDocuments: lab.passport?.qualityDocuments ?? null,
    registrationNumber: lab.passport?.registrationNumber ?? null,
    registrationIssuedBy: lab.passport?.registrationIssuedBy ?? null,
    registrationIssuedAt: toIso(lab.passport?.registrationIssuedAt),
    registrationValidUntil: toIso(lab.passport?.registrationValidUntil),
    approvedAt: toIso(lab.passport?.approvedAt),
    passportVersion: lab.passport?.passportVersion ?? null,
    notes: lab.passport?.notes ?? null,
  } as const;

  const requiredFields = passportRequiredFields[laboratory.passportProfile];
  const missingFields = requiredFields
    .filter((key) => {
      const value = laboratory[key as keyof typeof laboratory];
      if (typeof value === "string") return value.trim().length === 0;
      return value === null || value === undefined;
    })
    .map((key) => ({ key, label: passportFieldLabel[key] }));

  const warnings: string[] = [];
  if (devices.length === 0) warnings.push("К лаборатории не привязаны средства измерения.");
  if (engineers.length === 0) warnings.push("К лаборатории не привязаны специалисты.");
  if (!lab.company.legalName || !lab.company.documentProfile?.legalAddress) {
    warnings.push("Не заполнены полные реквизиты компании для официального документа.");
  }

  const completionPercent =
    requiredFields.length === 0
      ? 100
      : Math.round(((requiredFields.length - missingFields.length) / requiredFields.length) * 100);

  const fileSafeName = lab.name.replace(/[^\wа-яА-ЯёЁ\-]+/g, "_").slice(0, 80);

  return {
    generatedAt: new Date(),
    fileSafeName,
    company: {
      id: lab.company.id,
      name: lab.company.name,
      legalName: lab.company.legalName,
      inn: lab.company.inn,
      kpp: lab.company.kpp,
      ogrn: lab.company.documentProfile?.ogrn ?? null,
      email: lab.company.email,
      phone: lab.company.phone,
      website: lab.company.documentProfile?.website ?? null,
      legalAddress: lab.company.documentProfile?.legalAddress ?? null,
      postalAddress: lab.company.documentProfile?.postalAddress ?? null,
      headName: lab.company.documentProfile?.headName ?? null,
      headPosition: lab.company.documentProfile?.headPosition ?? null,
      signatoryName: lab.company.documentProfile?.signatoryName ?? null,
      signatoryPosition: lab.company.documentProfile?.signatoryPosition ?? null,
    },
    laboratory,
    devices,
    engineers,
    requiredFields,
    missingFields,
    completionPercent,
    warnings,
    profileLabel: passportProfileLabel[laboratory.passportProfile],
  };
}
