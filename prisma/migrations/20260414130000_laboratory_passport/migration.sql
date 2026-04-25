-- CreateEnum
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PassportProfile') THEN
    CREATE TYPE "PassportProfile" AS ENUM ('UNIVERSAL', 'ETL', 'ACCREDITATION');
  END IF;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "CompanyDocumentProfile" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "ogrn" TEXT,
  "website" TEXT,
  "legalAddress" TEXT,
  "postalAddress" TEXT,
  "headName" TEXT,
  "headPosition" TEXT,
  "signatoryName" TEXT,
  "signatoryPosition" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "CompanyDocumentProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "LaboratoryPassport" (
  "id" TEXT NOT NULL,
  "laboratoryId" TEXT NOT NULL,
  "passportProfile" "PassportProfile" NOT NULL DEFAULT 'UNIVERSAL',
  "labCode" TEXT,
  "departmentName" TEXT,
  "headName" TEXT,
  "headPosition" TEXT,
  "responsibleName" TEXT,
  "responsiblePosition" TEXT,
  "createdBasis" TEXT,
  "scopeDescription" TEXT,
  "methodsAndStandards" TEXT,
  "roomsSummary" TEXT,
  "environmentConditions" TEXT,
  "equipmentNotes" TEXT,
  "qualityDocuments" TEXT,
  "registrationNumber" TEXT,
  "registrationIssuedBy" TEXT,
  "registrationIssuedAt" TIMESTAMP(3),
  "registrationValidUntil" TIMESTAMP(3),
  "approvedAt" TIMESTAMP(3),
  "passportVersion" TEXT,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LaboratoryPassport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "CompanyDocumentProfile_companyId_key" ON "CompanyDocumentProfile"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "LaboratoryPassport_laboratoryId_key" ON "LaboratoryPassport"("laboratoryId");

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'CompanyDocumentProfile_companyId_fkey'
  ) THEN
    ALTER TABLE "CompanyDocumentProfile"
      ADD CONSTRAINT "CompanyDocumentProfile_companyId_fkey"
      FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- AddForeignKey
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LaboratoryPassport_laboratoryId_fkey'
  ) THEN
    ALTER TABLE "LaboratoryPassport"
      ADD CONSTRAINT "LaboratoryPassport_laboratoryId_fkey"
      FOREIGN KEY ("laboratoryId") REFERENCES "Laboratory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
