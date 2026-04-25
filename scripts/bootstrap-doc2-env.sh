#!/usr/bin/env bash
# На сервере: создаёт /root/doc2/.env из DATABASE_URL существующего контейнера doclabs-app.
set -euo pipefail
TARGET="${1:-/root/doc2}"
mkdir -p "$TARGET"

if [[ -f "$TARGET/.env" ]]; then
  echo ".env уже есть: $TARGET/.env"
  exit 0
fi

if ! docker exec doclabs-app printenv DATABASE_URL >/tmp/doc2_db_url.txt 2>/dev/null; then
  echo "Не удалось прочитать DATABASE_URL из контейнера doclabs-app. Задайте .env вручную."
  exit 1
fi

DB="$(tr -d '\r\n' </tmp/doc2_db_url.txt)"
rm -f /tmp/doc2_db_url.txt

AUTH_SECRET="$(openssl rand -hex 32)"
# Второй инстанс на 3001, чтобы не пересекаться с Docker на 3000
AUTH_URL="${AUTH_URL:-http://147.45.246.164:3001}"

cat >"$TARGET/.env" <<EOF
DATABASE_URL=$DB
AUTH_SECRET=$AUTH_SECRET
AUTH_URL=$AUTH_URL
EOF

chmod 600 "$TARGET/.env"
echo "Создан $TARGET/.env (AUTH_URL=$AUTH_URL)"
