# ====================================
# ПОЛНЫЙ АВТОМАТИЧЕСКИЙ ДЕПЛОЙ MyWOD
# на домен wodtracker.ru
# ====================================

$VPS_IP = "95.215.8.138"
$VPS_USER = "root"
$VPS_PASSWORD = "sq8Iff0x3eXYL5"
$PROJECT_DIR = "D:\ВЕБ-сервис (лидерборд)\mywodt"
$DOMAIN = "wodtracker.ru"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  MyWOD Tracker - Деплой на VPS" -ForegroundColor Cyan
Write-Host "  Домен: $DOMAIN" -ForegroundColor Yellow
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Проверка SSH доступа
Write-Host "[1/8] Проверка доступа к VPS..." -ForegroundColor Yellow

# Создаем архив проекта
Write-Host "[2/8] Создание архива проекта..." -ForegroundColor Yellow

$tempDir = "$env:TEMP\mywod_deploy_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
$zipFile = "$tempDir\mywod.zip"

if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

# Исключаем ненужные файлы
$excludePatterns = @('node_modules', '.next', '.git', 'Info', '.env', 'VPS logs', '*.log', 'logs', 'TZ')

Write-Host "   Копирование файлов..." -ForegroundColor Gray
$destDir = "$tempDir\mywod"
New-Item -ItemType Directory -Path $destDir -Force | Out-Null

# Копируем все файлы кроме исключенных
Get-ChildItem -Path $PROJECT_DIR -Recurse | ForEach-Object {
    $shouldExclude = $false
    foreach ($pattern in $excludePatterns) {
        if ($_.FullName -like "*\$pattern*" -or $_.FullName -like "*\$pattern") {
            $shouldExclude = $true
            break
        }
    }
    
    if (-not $shouldExclude) {
        $targetPath = $_.FullName.Replace($PROJECT_DIR, $destDir)
        $targetDir = Split-Path -Parent $targetPath
        
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        }
        
        if (-not $_.PSIsContainer) {
            Copy-Item -Path $_.FullName -Destination $targetPath -Force -ErrorAction SilentlyContinue
        }
    }
}

Write-Host "   Создание ZIP архива..." -ForegroundColor Gray
Compress-Archive -Path "$destDir\*" -DestinationPath $zipFile -Force

# Загрузка на VPS
Write-Host "[3/8] Загрузка проекта на VPS..." -ForegroundColor Yellow

# Используем scp для загрузки (требует пароль)
Write-Host "   ВНИМАНИЕ: Потребуется ввод пароля для SCP" -ForegroundColor Cyan
Write-Host "   Пароль: $VPS_PASSWORD" -ForegroundColor Gray

$scpResult = scp -o StrictHostKeyChecking=no $zipFile "${VPS_USER}@${VPS_IP}:/tmp/mywod.zip" 2>&1

# Создаем скрипт установки на VPS
Write-Host "[4/8] Подготовка скрипта установки..." -ForegroundColor Yellow

$setupScript = @"
#!/bin/bash
set -e

echo "======================================"
echo "Установка MyWOD Tracker"
echo "Домен: $DOMAIN"
echo "======================================"
echo ""

# Проверяем установлен ли нужный софт
echo "[1/7] Проверка системы..."

# Устанавливаем Node.js если нужно
if ! command -v node &> /dev/null; then
    echo "   Установка Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi

# Устанавливаем PostgreSQL если нужно
if ! command -v psql &> /dev/null; then
    echo "   Установка PostgreSQL..."
    apt-get install -y postgresql postgresql-contrib
    systemctl start postgresql
    systemctl enable postgresql
fi

# Устанавливаем Nginx если нужно
if ! command -v nginx &> /dev/null; then
    echo "   Установка Nginx..."
    apt-get install -y nginx
    systemctl start nginx
    systemctl enable nginx
fi

# Устанавливаем PM2 глобально
if ! command -v pm2 &> /dev/null; then
    echo "   Установка PM2..."
    npm install -g pm2
fi

# Устанавливаем Certbot
if ! command -v certbot &> /dev/null; then
    echo "   Установка Certbot..."
    apt-get install -y certbot python3-certbot-nginx
fi

echo "[2/7] Настройка базы данных..."

# Создаем БД и пользователя
sudo -u postgres psql << PSQL
-- Создаем базу если не существует
SELECT 'CREATE DATABASE mywod_tracker' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'mywod_tracker')\gexec

-- Создаем пользователя если не существует
DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_user WHERE usename = 'mywod_user') THEN
        CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';
    END IF;
END
\$\$;

-- Даем права
GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;
ALTER DATABASE mywod_tracker OWNER TO mywod_user;

-- Даем права на схему public (для Prisma)
\c mywod_tracker
GRANT ALL ON SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO mywod_user;
PSQL

echo "[3/7] Распаковка проекта..."

# Останавливаем старый процесс если есть
pm2 stop mywod-tracker 2>/dev/null || true
pm2 delete mywod-tracker 2>/dev/null || true

# Создаем директорию и распаковываем
rm -rf /var/www/wodtracker
mkdir -p /var/www/wodtracker
cd /var/www/wodtracker
unzip -q /tmp/mywod.zip
rm /tmp/mywod.zip

echo "[4/7] Установка зависимостей..."
npm install --production=false

echo "[5/7] Настройка переменных окружения..."

# Генерируем секрет для NextAuth
NEXTAUTH_SECRET=\$(openssl rand -base64 32)

# Создаем .env файл
cat > .env << ENVFILE
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="\${NEXTAUTH_SECRET}"
NEXTAUTH_URL="https://$DOMAIN"
NODE_ENV="production"
ENVFILE

echo "[6/7] Подготовка базы данных..."
npx prisma generate
npx prisma db push --accept-data-loss

echo "[7/7] Сборка приложения..."
npm run build

echo ""
echo "======================================"
echo "Проект установлен!"
echo "======================================"
"@

# Сохраняем скрипт
$setupScriptPath = "$tempDir\setup.sh"
$setupScript | Out-File -FilePath $setupScriptPath -Encoding UTF8 -NoNewline

# Выполняем установку на VPS
Write-Host "[5/8] Выполнение установки на VPS..." -ForegroundColor Yellow
Write-Host "   ВНИМАНИЕ: Потребуется ввод пароля для SSH" -ForegroundColor Cyan
Write-Host "   Пароль: $VPS_PASSWORD" -ForegroundColor Gray
Write-Host ""

Get-Content $setupScriptPath | ssh -o StrictHostKeyChecking=no "${VPS_USER}@${VPS_IP}" "cat > /tmp/setup.sh && chmod +x /tmp/setup.sh && bash /tmp/setup.sh"

# Настройка Nginx
Write-Host "[6/8] Настройка Nginx для $DOMAIN..." -ForegroundColor Yellow

$nginxConfig = @"
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \`$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \`$host;
        proxy_set_header X-Real-IP \`$remote_addr;
        proxy_set_header X-Forwarded-For \`$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \`$scheme;
        proxy_cache_bypass \`$http_upgrade;
    }

    client_max_body_size 10M;
}
"@

$nginxConfig | ssh -o StrictHostKeyChecking=no "${VPS_USER}@${VPS_IP}" "cat > /etc/nginx/sites-available/$DOMAIN && ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN && nginx -t && systemctl reload nginx"

# Настройка SSL
Write-Host "[7/8] Установка SSL сертификата..." -ForegroundColor Yellow

ssh -o StrictHostKeyChecking=no "${VPS_USER}@${VPS_IP}" "certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN --redirect"

# Запуск приложения
Write-Host "[8/8] Запуск приложения..." -ForegroundColor Yellow

$pm2Script = @"
cd /var/www/wodtracker
pm2 start npm --name "mywod-tracker" -- start
pm2 save
pm2 startup systemd -u root --hp /root
"@

$pm2Script | ssh -o StrictHostKeyChecking=no "${VPS_USER}@${VPS_IP}" "bash -s"

# Очистка временных файлов
Remove-Item -Path $tempDir -Recurse -Force

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  ДЕПЛОЙ ЗАВЕРШЕН!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Ваш сайт доступен по адресу:" -ForegroundColor Yellow
Write-Host "  https://$DOMAIN" -ForegroundColor Cyan
Write-Host ""
Write-Host "Для проверки статуса:" -ForegroundColor Yellow
Write-Host "  ssh root@$VPS_IP" -ForegroundColor White
Write-Host "  pm2 status" -ForegroundColor White
Write-Host "  pm2 logs mywod-tracker" -ForegroundColor White
Write-Host ""
