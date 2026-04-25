#!/usr/bin/env bash
# Разовая настройка: миграции и замена DATABASE_URL в .env на владельца БД.
# Пароль не хранится в репозитории. Перед запуском:
#   export SEREGA_URL='postgresql://serega:ВАШ_ПАРОЛЬ@HOST:5432/doclabs?sslmode=verify-full&sslrootcert=/root/doc2/sert/ca.crt'
#   export NEW_DATABASE_URL='postgresql://serega:...'  # тот же URL для записи в .env (опционально)
set -euo pipefail

SSL_CERT="/root/doc2/sert/ca.crt"
SEREGA_URL="${SEREGA_URL:-}"

if [ -z "$SEREGA_URL" ]; then
  echo "Задайте SEREGA_URL (см. комментарий в scripts/fix-db-user.sh)" >&2
  exit 1
fi

echo "=== Applying migrations (as DB owner) ==="
psql "$SEREGA_URL" -f /tmp/apply-new-migrations.sql

if [ -n "${NEW_DATABASE_URL:-}" ]; then
  echo ""
  echo "=== Updating /root/doc2/.env ==="
  export NEW_DATABASE_URL
  python3 - <<'PY'
import re, os
env_path = "/root/doc2/.env"
data = open(env_path).read()
new_url = os.environ["NEW_DATABASE_URL"].strip()
data_new = re.sub(
    r"^DATABASE_URL=.*$",
    f'DATABASE_URL="{new_url}"',
    data,
    flags=re.MULTILINE,
)
open(env_path, "w").write(data_new)
print("DATABASE_URL updated")
PY
  pm2 restart doclabs --update-env
else
  echo "NEW_DATABASE_URL не задан — .env не менялся. Задайте вручную и pm2 restart doclabs --update-env"
fi

echo "Done."
