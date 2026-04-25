-- Выполнить от имени владельца БД (serega) или суперпользователя в psql на базе doclabs.
-- Замените gen_user при необходимости на вашего пользователя.

GRANT USAGE ON SCHEMA public TO gen_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO gen_user;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO gen_user;

-- Для Prisma Migrate (запись в _prisma_migrations):
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public._prisma_migrations TO gen_user;

-- Новые таблицы в будущем (если владелец остаётся тем же):
ALTER DEFAULT PRIVILEGES FOR ROLE serega IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO gen_user;
ALTER DEFAULT PRIVILEGES FOR ROLE serega IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO gen_user;
