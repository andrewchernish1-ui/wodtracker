#!/bin/bash
set -e

echo "======================================"
echo "MyWOD Tracker - Установка на VPS"
echo "======================================"
echo ""

# 1. Проверка и установка софта
echo "[1/7] Проверка системы..."

if ! command -v node &> /dev/null; then
    echo "   Установка Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
else
    echo "   Node.js уже установлен: $(node --version)"
fi

if ! command -v psql &> /dev/null; then
    echo "   Установка PostgreSQL..."
    export DEBIAN_FRONTEND=noninteractive
    apt-get install -y postgresql postgresql-contrib
    systemctl start postgresql
    systemctl enable postgresql
else
    echo "   PostgreSQL уже установлен"
fi

if ! command -v nginx &> /dev/null; then
    echo "   Установка Nginx..."
    apt-get install -y nginx
    systemctl start nginx
    systemctl enable nginx
else
    echo "   Nginx уже установлен"
fi

if ! command -v pm2 &> /dev/null; then
    echo "   Установка PM2..."
    npm install -g pm2
else
    echo "   PM2 уже установлен"
fi

if ! command -v certbot &> /dev/null; then
    echo "   Установка Certbot..."
    apt-get install -y certbot python3-certbot-nginx
else
    echo "   Certbot уже установлен"
fi

apt-get install -y unzip

# 2. Настройка базы данных
echo ""
echo "[2/7] Настройка базы данных..."

sudo -u postgres psql << 'PSQL'
-- Создаем базу если не существует
SELECT 'CREATE DATABASE mywod_tracker'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'mywod_tracker')\gexec

-- Создаем пользователя если не существует
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = 'mywod_user') THEN
        CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';
    END IF;
END
$$;

-- Даем права
GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;
ALTER DATABASE mywod_tracker OWNER TO mywod_user;
PSQL

# Подключаемся к БД и даем права на схему
sudo -u postgres psql -d mywod_tracker << 'PSQL2'
GRANT ALL ON SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO mywod_user;
PSQL2

echo "   База данных настроена"

# 3. Распаковка проекта
echo ""
echo "[3/7] Распаковка проекта..."

# Останавливаем старый процесс
pm2 stop mywod-tracker 2>/dev/null || true
pm2 delete mywod-tracker 2>/dev/null || true

# Создаем директорию
rm -rf /var/www/wodtracker
mkdir -p /var/www/wodtracker
cd /var/www/wodtracker

# Распаковываем
unzip -q /tmp/mywod.zip
rm /tmp/mywod.zip

echo "   Проект распакован"

# 4. Настройка переменных окружения
echo ""
echo "[4/7] Настройка переменных окружения..."

# Генерируем секрет
NEXTAUTH_SECRET=$(openssl rand -base64 32)

cat > .env << ENVFILE
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="${NEXTAUTH_SECRET}"
NEXTAUTH_URL="https://wodtracker.ru"
NODE_ENV="production"
ENVFILE

echo "   .env файл создан"

# 5. Установка зависимостей и сборка
echo ""
echo "[5/7] Установка зависимостей..."
npm install

echo ""
echo "[6/7] Подготовка базы данных..."
npx prisma generate
npx prisma db push --accept-data-loss

echo ""
echo "[7/7] Сборка приложения..."
npm run build

echo ""
echo "======================================"
echo "Установка завершена!"
echo "======================================"
