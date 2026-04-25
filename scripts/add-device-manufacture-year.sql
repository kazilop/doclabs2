-- Выполнить в SQL-консоли Timeweb (владелец БД / роль с правом ALTER на таблицу "Device").
-- Нужно для импорта ФГИС и поля «год выпуска». После выполнения на VPS:
--   cd /root/doc2 && npx prisma migrate resolve --applied 20260418120000_device_manufacture_year
--   pm2 restart doclabs
--
-- Если команда resolve ругается, проверьте запись в _prisma_migrations и при необходимости
-- удалите строку со статусом failed для этой миграции (см. документацию Prisma P3018).

ALTER TABLE "Device" ADD COLUMN IF NOT EXISTS "manufactureYear" INTEGER;
