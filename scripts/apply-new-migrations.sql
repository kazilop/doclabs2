-- Apply new columns for DocLabs v2 redesign (2026-04-18)
-- Run as DB owner / superuser

-- Engineer: photo, department, rating, archive
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "department" TEXT;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "rating" INTEGER;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "isArchived" BOOLEAN NOT NULL DEFAULT false;

-- Device: maintenance, supplier, spare parts
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "nextMaintenanceDate" TIMESTAMP(3);
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "supplierInfo" TEXT;
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "sparePartsNote" TEXT;

-- Laboratory: accreditation expiry, documents, photos
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "accreditationExpiresAt" TIMESTAMP(3);
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "documentUrls" TEXT;
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "photoUrls" TEXT;
