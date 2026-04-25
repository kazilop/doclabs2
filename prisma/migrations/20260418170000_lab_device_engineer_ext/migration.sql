-- Laboratory: add accreditationExpiresAt, documentUrls, photoUrls
ALTER TABLE "Laboratory" ADD COLUMN "accreditationExpiresAt" TIMESTAMP(3);
ALTER TABLE "Laboratory" ADD COLUMN "documentUrls" TEXT;
ALTER TABLE "Laboratory" ADD COLUMN "photoUrls" TEXT;

-- Device: add nextMaintenanceDate, supplierInfo, sparePartsNote
ALTER TABLE "Device" ADD COLUMN "nextMaintenanceDate" TIMESTAMP(3);
ALTER TABLE "Device" ADD COLUMN "supplierInfo" TEXT;
ALTER TABLE "Device" ADD COLUMN "sparePartsNote" TEXT;

-- Engineer: add department, rating, isArchived
ALTER TABLE "Engineer" ADD COLUMN "department" TEXT;
ALTER TABLE "Engineer" ADD COLUMN "rating" INTEGER;
ALTER TABLE "Engineer" ADD COLUMN "isArchived" BOOLEAN NOT NULL DEFAULT false;
