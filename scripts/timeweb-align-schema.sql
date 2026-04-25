-- Выполнить в SQL-консоли хостинга (владелец БД / суперпользователь), если у приложения
-- нет прав: ERROR: must be owner of table Company.
-- После выполнения: на VPS — pm2 restart doclabs
--
-- ═══════════════════════════════════════════════════
-- БЛОК 2026-04-18: Новые поля для DocLabs v2 redesign
-- ═══════════════════════════════════════════════════

-- Engineer: фото, подразделение, рейтинг, архив
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "photoUrl" TEXT;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "department" TEXT;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "rating" INTEGER;
ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "isArchived" BOOLEAN NOT NULL DEFAULT false;

-- Device: плановое ТО, поставщик, расходники
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "nextMaintenanceDate" TIMESTAMP(3);
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "supplierInfo" TEXT;
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "sparePartsNote" TEXT;

-- Laboratory: дата аккредитации, документы, фотографии
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "accreditationExpiresAt" TIMESTAMP(3);
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "documentUrls" TEXT;
ALTER TABLE "Laboratory" ADD COLUMN IF NOT EXISTS "photoUrls" TEXT;

-- ═══════════════════════════════════════════════════
-- Оригинальные строки (существующие поля)

-- Поле для импорта ФГИС «Аршин» (год выпуска СИ). См. также scripts/add-device-manufacture-year.sql
ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "manufactureYear" INTEGER;

-- Расширенные модули (качество, план, СИ+, кадры, лаборатории): полный скрипт —
-- scripts/enterprise-module-tables.sql (выполнять владельцем БД, если migrate недоступен).

ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "maxDevices" INTEGER NOT NULL DEFAULT 500;
ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "maxEngineers" INTEGER NOT NULL DEFAULT 100;

ALTER TABLE "Engineer" ADD COLUMN IF NOT EXISTS "userId" TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS "Engineer_userId_key" ON "Engineer" ("userId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Engineer_userId_fkey'
  ) THEN
    ALTER TABLE "Engineer"
      ADD CONSTRAINT "Engineer_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
