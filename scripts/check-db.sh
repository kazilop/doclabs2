#!/usr/bin/env bash
# Проверка схемы: использует DATABASE_URL из /root/doc2/.env (без паролей в скрипте).
set -euo pipefail
cd /root/doc2

set -a
# shellcheck disable=SC1091
source .env
set +a

echo "=== DATABASE_URL (маскировка) ==="
echo "$DATABASE_URL" | sed 's/:.*@/:***@/'

echo ""
echo "=== Проверка колонок ==="
psql "$DATABASE_URL" -c "
SELECT column_name FROM information_schema.columns
WHERE table_name = 'Engineer' AND column_name IN ('photoUrl','department','rating','isArchived')
UNION ALL
SELECT column_name FROM information_schema.columns
WHERE table_name = 'Device' AND column_name IN ('nextMaintenanceDate','supplierInfo','sparePartsNote')
UNION ALL
SELECT column_name FROM information_schema.columns
WHERE table_name = 'Laboratory' AND column_name IN ('accreditationExpiresAt','documentUrls','photoUrls');
"

echo ""
echo "=== PM2 ==="
pm2 status
