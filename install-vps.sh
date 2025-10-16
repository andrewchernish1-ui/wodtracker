#!/bin/bash
# Автоматическая настройка VPS для MyWOD Tracker
# Скопируйте весь этот файл и выполните на VPS

set -e

echo ""
echo "========================================="
echo "  MyWOD Tracker - Автоустановка на VPS  "
echo "========================================="
echo ""

# Обновление системы
echo "► Шаг 1/13: Обновление системы..."
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get upgrade -y -qq

# Базовый софт
echo "► Шаг 2/13: Установка базового софта..."
apt-get install -y -qq curl wget git build-essential ufw

# Node.js
echo "► Шаг 3/13: Установка Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - > /dev/null
apt-get install -y -qq nodejs
echo "   Node.js $(node --version) установлен ✓"

# PostgreSQL
echo "► Шаг 4/13: Установка PostgreSQL..."
apt-get install -y -qq postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql > /dev/null 2>&1
echo "   PostgreSQL установлен ✓"

# Создание БД
echo "► Шаг 5/13: Создание базы данных..."
sudo -u postgres psql -c "CREATE DATABASE mywod_tracker;" 2>/dev/null || echo "   База уже существует"
sudo -u postgres psql -c "CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';" 2>/dev/null || echo "   Пользователь уже существует"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;" > /dev/null
sudo -u postgres psql -c "ALTER DATABASE mywod_tracker OWNER TO mywod_user;" > /dev/null
echo "   БД mywod_tracker создана ✓"

# Nginx
echo "► Шаг 6/13: Установка Nginx..."
apt-get install -y -qq nginx
systemctl start nginx
systemctl enable nginx > /dev/null 2>&1
echo "   Nginx установлен ✓"

# Certbot
echo "► Шаг 7/13: Установка Certbot для SSL..."
apt-get install -y -qq certbot python3-certbot-nginx
echo "   Certbot установлен ✓"

# Firewall
echo "► Шаг 8/13: Настройка Firewall..."
ufw --force enable > /dev/null 2>&1
ufw allow 22/tcp > /dev/null 2>&1
ufw allow 80/tcp > /dev/null 2>&1
ufw allow 443/tcp > /dev/null 2>&1
echo "   Firewall настроен ✓"

# Директория проекта
echo "► Шаг 9/13: Создание директории проекта..."
mkdir -p /var/www/mywod/logs
echo "   Директория /var/www/mywod создана ✓"

# SSH ключ для GitHub
echo "► Шаг 10/13: Генерация SSH ключа для GitHub..."
mkdir -p /root/.ssh
if [ ! -f /root/.ssh/github_mywod ]; then
    ssh-keygen -t ed25519 -C "vps@andrewchernish.ru" -f /root/.ssh/github_mywod -N "" > /dev/null
fi

cat << 'SSHCONFIG' > /root/.ssh/config
Host github.com
  HostName github.com
  User git
  IdentityFile /root/.ssh/github_mywod
  StrictHostKeyChecking no
SSHCONFIG

chmod 600 /root/.ssh/config
echo "   SSH ключ сгенерирован ✓"

# PM2
echo "► Шаг 11/13: Установка PM2..."
npm install -g pm2 > /dev/null 2>&1
echo "   PM2 установлен ✓"

# Информация
echo "► Шаг 12/13: Сохранение информации..."
cat << INFO > /root/mywod_info.txt
MyWOD Tracker - Информация о установке
========================================

DATABASE_URL: postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public

GitHub SSH Key (добавьте в GitHub):
$(cat /root/.ssh/github_mywod.pub)

Следующие шаги:
1. Добавьте SSH ключ выше в GitHub:
   https://github.com/andrewchernish1-ui/mywod/settings/keys
   - Title: VPS Deploy Key  
   - Key: скопируйте ключ выше
   - ✓ Allow write access

2. Затем выполните команды ниже для клонирования проекта
INFO

echo "   Информация сохранена в /root/mywod_info.txt ✓"

# Вывод SSH ключа
echo "► Шаг 13/13: Готово!"
echo ""
echo "========================================="
echo "  Базовая настройка VPS завершена! ✓"
echo "========================================="
echo ""
echo "📋 ВАЖНО! Скопируйте этот SSH ключ:"
echo ""
echo "────────────────────────────────────────"
cat /root/.ssh/github_mywod.pub
echo "────────────────────────────────────────"
echo ""
echo "🔗 Добавьте его в GitHub:"
echo "   https://github.com/andrewchernish1-ui/mywod/settings/keys"
echo ""
echo "   1. Нажмите 'Add deploy key'"
echo "   2. Title: VPS Deploy Key"
echo "   3. Key: вставьте ключ выше"
echo "   4. ✅ Отметьте 'Allow write access'"
echo "   5. Нажмите 'Add key'"
echo ""
echo "Затем выполните эти команды для установки приложения:"
echo ""
echo "────────────────────────────────────────"
echo "cd /var/www"
echo "git clone git@github.com:andrewchernish1-ui/mywod.git"
echo "cd mywod"
echo "npm install"
echo ""
echo "# Создайте .env файл"
echo "NEXT_SECRET=\$(openssl rand -base64 32)"
echo "cat << ENVFILE > .env"
echo "DATABASE_URL=\"postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public\""
echo "NEXTAUTH_SECRET=\"\$NEXT_SECRET\""
echo "NEXTAUTH_URL=\"https://andrewchernish.ru/mywod\""
echo "NODE_ENV=\"production\""
echo "ENVFILE"
echo ""
echo "npx prisma generate"
echo "npx prisma migrate deploy"
echo "npm run build"
echo "pm2 start ecosystem.config.js"
echo "pm2 startup"
echo "pm2 save"
echo "────────────────────────────────────────"
echo ""
echo "📝 Вся информация сохранена в: /root/mywod_info.txt"
echo ""
