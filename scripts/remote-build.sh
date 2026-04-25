#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# На VPS с малым объёмом RAM npm ci/next build часто убивает OOM-killer — включаем swap.
if [[ "$(id -u)" == "0" ]] && ! swapon --show 2>/dev/null | grep -q .; then
  if [[ -f /doclabs-swapfile ]]; then
    swapon /doclabs-swapfile 2>/dev/null || true
  else
    echo "Создаём /doclabs-swapfile 2 ГиБ для сборки (однократно)..."
    if fallocate -l 2G /doclabs-swapfile 2>/dev/null || dd if=/dev/zero of=/doclabs-swapfile bs=1M count=2048; then
      chmod 600 /doclabs-swapfile
      mkswap /doclabs-swapfile
      swapon /doclabs-swapfile
      echo "Swap активирован."
    else
      echo "Не удалось создать swap — продолжаем без него."
    fi
  fi
fi

# Старые маршруты в src/app/<segment> конфликтуют с app/(workspace)/<segment> после переезда;
# tar не удаляет файлы с сервера — снимаем легаси-каталоги перед сборкой.
for seg in dashboard devices engineers laboratories reports; do
  if [[ -d "$ROOT/src/app/$seg" ]]; then
    rm -rf "$ROOT/src/app/$seg"
  fi
done

# Не выставлять NODE_ENV=production до сборки — иначе npm ci пропустит devDependencies (Tailwind, types).
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js не найден. Установите Node 20+, например:"
  echo "  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -"
  echo "  apt-get install -y nodejs"
  exit 1
fi

if [[ ! -f .env ]]; then
  echo "Ошибка: нет $ROOT/.env"
  echo "Пример DATABASE_URL для Timeweb (пользователь-владелец):"
  echo '  DATABASE_URL="postgresql://serega:PASSWORD@HOST.twc1.net:5432/doclabs?sslmode=verify-full&sslrootcert=/root/doc2/sert/ca.crt"'
  echo "Скопируйте .env.example в .env и задайте переменные."
  exit 1
fi

python3 - <<'PY'
from pathlib import Path

env_path = Path(".env")
lines = env_path.read_text(encoding="utf-8").splitlines()
updated = []
replaced = False

for line in lines:
    if line.startswith("AUTH_URL="):
        raw = line.split("=", 1)[1].strip().strip('"').strip("'")
        if raw in {"http://localhost:3000", "http://127.0.0.1:3000"}:
            updated.append('AUTH_URL="https://doclabs.ru"')
            replaced = True
            continue
    updated.append(line)

if replaced:
    env_path.write_text("\n".join(updated) + "\n", encoding="utf-8")
    print("AUTH_URL в .env обновлён на https://doclabs.ru")
PY

export NPM_CONFIG_MAX_SOCKETS="${NPM_CONFIG_MAX_SOCKETS:-2}"
set +e
npm ci --no-audit --no-fund
ci_ok=$?
set -e
if [[ "$ci_ok" -ne 0 ]]; then
  echo "npm ci не удался (код $ci_ok), пробуем npm install — типично при нехватке памяти во время ci"
  rm -rf node_modules
  npm install --no-audit --no-fund
fi

# Импорт ФГИС «Аршин»: скриншот карточки в headless Chromium
if npx playwright install chromium; then
  echo "Playwright Chromium установлен."
  if [[ "$(id -u)" == "0" ]]; then
    npx playwright install-deps chromium || echo "Предупреждение: install-deps не выполнился — при ошибках скриншота установите зависимости вручную (см. вывод playwright)."
  fi
else
  echo "Предупреждение: playwright install chromium не удался — импорт ФГИС будет только со ссылкой на ФГИС без PNG."
fi

# На небольшом VPS кэши сборок и journald быстро съедают диск.
# Чистим их только при достижении порога использования root-раздела.
root_used_pct="$(df --output=pcent / | awk 'NR==2 { gsub("%", "", $1); print $1 }')"
if [[ -n "${root_used_pct:-}" ]] && [[ "$root_used_pct" -ge 75 ]]; then
  echo "Использование / = ${root_used_pct}%: выполняем мягкую очистку кэшей."
  if command -v docker >/dev/null 2>&1; then
    docker builder prune -af >/dev/null 2>&1 || true
  fi
  if command -v journalctl >/dev/null 2>&1; then
    journalctl --vacuum-size=200M >/dev/null 2>&1 || true
  fi
  if command -v apt-get >/dev/null 2>&1; then
    apt-get clean >/dev/null 2>&1 || true
  fi
  npm cache clean --force >/dev/null 2>&1 || true
fi

set +e
npx prisma migrate deploy
migrate_ok=$?
if [[ "$migrate_ok" -ne 0 ]]; then
  echo "migrate deploy не применился (код $migrate_ok) — пробуем prisma db push"
  npx prisma db push --skip-generate
  push_ok=$?
  if [[ "$push_ok" -ne 0 ]]; then
    echo "db push тоже недоступен (нет прав DDL на БД). Продолжаем сборку — схема должна уже совпадать с prisma/schema.prisma"
  fi
fi
set -e
npx prisma db seed || echo "Предупреждение: seed пропущен (нет прав или данные уже есть)"
NODE_ENV=production npm run build

if command -v pm2 >/dev/null 2>&1; then
  pm2 delete doclabs 2>/dev/null || true
  pm2 start ecosystem.config.cjs
  pm2 save
  echo "Запущено через PM2. Проверка: pm2 status"
else
  echo "PM2 не установлен. Запуск вручную: npm run start"
fi
