#!/usr/bin/env bash
# Однократно на Debian/Ubuntu: PostgreSQL, пользователь и БД doclabs.
# Пароль пользователя БД задаётся переменной DOCLABS_DB_PASSWORD (или будет сгенерирован).
set -euo pipefail

if [[ "${EUID:-}" -ne 0 ]]; then
  echo "Запустите от root: sudo bash scripts/init-server-debian.sh"
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y postgresql postgresql-contrib

PW="${DOCLABS_DB_PASSWORD:-$(openssl rand -base64 24 | tr -d '/+=' | head -c 24)}"

sudo -u postgres psql -tc "SELECT 1 FROM pg_roles WHERE rolname='doclabs'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE USER doclabs WITH PASSWORD '$PW';"

sudo -u postgres psql -tc "SELECT 1 FROM pg_database WHERE datname='doclabs'" | grep -q 1 \
  || sudo -u postgres psql -c "CREATE DATABASE doclabs OWNER doclabs;"

sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE doclabs TO doclabs;"
sudo -u postgres psql -d doclabs -c "GRANT ALL ON SCHEMA public TO doclabs;"

echo "PostgreSQL готов."
echo "DATABASE_URL=\"postgresql://doclabs:$PW@127.0.0.1:5432/doclabs?schema=public\""
echo "Добавьте эту строку в /root/doc2/.env вместе с AUTH_SECRET и AUTH_URL."
