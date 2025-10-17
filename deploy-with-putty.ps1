# ====================================
# ДЕПЛОЙ с использованием PuTTY plink
# (если OpenSSH не работает)
# ====================================

$VPS_IP = "95.215.8.138"
$VPS_USER = "root"
$VPS_PASSWORD = "sq8Iff0x3eXYL5"
$PROJECT_DIR = "D:\ВЕБ-сервис (лидерборд)\mywodt"
$DOMAIN = "wodtracker.ru"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  MyWOD Deeploy с PuTTY" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Проверяем наличие plink
$plinkPaths = @(
    "C:\Program Files\PuTTY\plink.exe",
    "C:\Program Files (x86)\PuTTY\plink.exe",
    "$env:ProgramFiles\PuTTY\plink.exe",
    "${env:ProgramFiles(x86)}\PuTTY\plink.exe"
)

$plinkPath = $null
foreach ($path in $plinkPaths) {
    if (Test-Path $path) {
        $plinkPath = $path
        break
    }
}

if (-not $plinkPath) {
    Write-Host "ОШИБКА: PuTTY plink не найден!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Пожалуйста, установите PuTTY:" -ForegroundColor Yellow
    Write-Host "  1. Скачайте: https://www.putty.org/" -ForegroundColor White
    Write-Host "  2. Установите PuTTY (полная установка)" -ForegroundColor White
    Write-Host "  3. Запустите этот скрипт снова" -ForegroundColor White
    Write-Host ""
    Write-Host "Или используйте ручной метод деплоя:" -ForegroundColor Yellow
    Write-Host "  См. DEPLOY_INSTRUCTIONS.md - Вариант 2" -ForegroundColor White
    Write-Host ""
    exit 1
}

Write-Host "Найден plink: $plinkPath" -ForegroundColor Green
Write-Host ""

# Функция для выполнения команд через plink
function Invoke-PlinkCommand {
    param($Command)
    
    $output = echo "y" | & $plinkPath -batch -pw $VPS_PASSWORD "${VPS_USER}@${VPS_IP}" $Command 2>&1
    return $output
}

# 1. Создание архива
Write-Host "[1/8] Создание архива проекта..." -ForegroundColor Yellow

$tempDir = "$env:TEMP\mywod_deploy"
$zipFile = "$tempDir\mywod.zip"

if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$destDir = "$tempDir\mywod"
New-Item -ItemType Directory -Path $destDir -Force | Out-Null

$excludePatterns = @('node_modules', '.next', '.git', 'Info', '.env', 'logs', 'TZ')

Get-ChildItem -Path $PROJECT_DIR -Recurse | ForEach-Object {
    $shouldExclude = $false
    foreach ($pattern in $excludePatterns) {
        if ($_.FullName -like "*\$pattern*") {
            $shouldExclude = $true
            break
        }
    }
    
    if (-not $shouldExclude -and -not $_.PSIsContainer) {
        $targetPath = $_.FullName.Replace($PROJECT_DIR, $destDir)
        $targetDir = Split-Path -Parent $targetPath
        
        if (-not (Test-Path $targetDir)) {
            New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        }
        
        Copy-Item -Path $_.FullName -Destination $targetPath -Force -ErrorAction SilentlyContinue
    }
}

Compress-Archive -Path "$destDir\*" -DestinationPath $zipFile -Force
Write-Host "   Архив создан: $zipFile" -ForegroundColor Gray

# 2. Загрузка на VPS
Write-Host "[2/8] Загрузка на VPS..." -ForegroundColor Yellow

$pscpPath = $plinkPath -replace "plink.exe", "pscp.exe"

if (Test-Path $pscpPath) {
    echo "y" | & $pscpPath -batch -pw $VPS_PASSWORD $zipFile "${VPS_USER}@${VPS_IP}:/tmp/mywod.zip"
    Write-Host "   Загрузка завершена" -ForegroundColor Gray
} else {
    Write-Host "   ОШИБКА: pscp.exe не найден!" -ForegroundColor Red
    Write-Host "   Используйте WinSCP для загрузки файлов вручную" -ForegroundColor Yellow
    exit 1
}

# 3. Проверка системы
Write-Host "[3/8] Проверка системы на VPS..." -ForegroundColor Yellow

$checkCmd = @"
echo 'Проверка установленного софта...'
command -v node >/dev/null 2>&1 && echo 'Node.js: OK' || echo 'Node.js: НЕ УСТАНОВЛЕН'
command -v npm >/dev/null 2>&1 && echo 'NPM: OK' || echo 'NPM: НЕ УСТАНОВЛЕН'
command -v psql >/dev/null 2>&1 && echo 'PostgreSQL: OK' || echo 'PostgreSQL: НЕ УСТАНОВЛЕН'
command -v nginx >/dev/null 2>&1 && echo 'Nginx: OK' || echo 'Nginx: НЕ УСТАНОВЛЕН'
command -v pm2 >/dev/null 2>&1 && echo 'PM2: OK' || echo 'PM2: НЕ УСТАНОВЛЕН'
"@

$checkResult = Invoke-PlinkCommand -Command $checkCmd
Write-Host $checkResult -ForegroundColor Gray

if ($checkResult -match "НЕ УСТАНОВЛЕН") {
    Write-Host ""
    Write-Host "   ВНИМАНИЕ: Некоторый софт не установлен!" -ForegroundColor Yellow
    Write-Host "   Выполняю установку..." -ForegroundColor Yellow
    
    $installCmd = @"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
command -v node >/dev/null 2>&1 || (curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs)
command -v psql >/dev/null 2>&1 || (apt-get install -y postgresql postgresql-contrib && systemctl start postgresql)
command -v nginx >/dev/null 2>&1 || (apt-get install -y nginx && systemctl start nginx)
command -v pm2 >/dev/null 2>&1 || npm install -g pm2
apt-get install -y unzip certbot python3-certbot-nginx
echo 'Установка завершена'
"@
    
    Invoke-PlinkCommand -Command $installCmd | Out-Null
    Write-Host "   Установка завершена" -ForegroundColor Gray
}

# 4. Настройка БД
Write-Host "[4/8] Настройка базы данных..." -ForegroundColor Yellow

$dbCmd = @"
sudo -u postgres psql -c \"CREATE DATABASE mywod_tracker;\" 2>/dev/null || echo 'DB exists'
sudo -u postgres psql -c \"CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';\" 2>/dev/null || echo 'User exists'
sudo -u postgres psql -c \"GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;\" 2>/dev/null
sudo -u postgres psql -c \"ALTER DATABASE mywod_tracker OWNER TO mywod_user;\" 2>/dev/null
sudo -u postgres psql -d mywod_tracker -c \"GRANT ALL ON SCHEMA public TO mywod_user;\" 2>/dev/null
echo 'База данных настроена'
"@

Invoke-PlinkCommand -Command $dbCmd | Out-Null
Write-Host "   База данных настроена" -ForegroundColor Gray

# 5. Распаковка и установка
Write-Host "[5/8] Установка проекта..." -ForegroundColor Yellow

$installCmd = @"
pm2 stop mywod-tracker 2>/dev/null || true
pm2 delete mywod-tracker 2>/dev/null || true
rm -rf /var/www/wodtracker
mkdir -p /var/www/wodtracker
cd /var/www/wodtracker
unzip -q /tmp/mywod.zip
rm /tmp/mywod.zip

cat > .env << 'ENVFILE'
DATABASE_URL=\"postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public\"
NEXTAUTH_SECRET=\"gL8QxVzN7PjY4kW9mR1sT3uE5cA6hF2bD9iK0lM3nO6pQ\"
NEXTAUTH_URL=\"https://$DOMAIN\"
NODE_ENV=\"production\"
ENVFILE

npm install
npx prisma generate
npx prisma db push --accept-data-loss
npm run build
echo 'Установка завершена'
"@

Invoke-PlinkCommand -Command $installCmd
Write-Host "   Проект установлен и собран" -ForegroundColor Gray

# 6. Настройка Nginx
Write-Host "[6/8] Настройка Nginx..." -ForegroundColor Yellow

$nginxCmd = @"
cat > /etc/nginx/sites-available/wodtracker.ru << 'NGINXCONF'
server {
    listen 80;
    server_name wodtracker.ru www.wodtracker.ru;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\\$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
        proxy_set_header X-Forwarded-For \\\$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \\\$scheme;
        proxy_cache_bypass \\\$http_upgrade;
    }

    client_max_body_size 10M;
}
NGINXCONF

ln -sf /etc/nginx/sites-available/wodtracker.ru /etc/nginx/sites-enabled/wodtracker.ru
nginx -t && systemctl reload nginx
echo 'Nginx настроен'
"@

Invoke-PlinkCommand -Command $nginxCmd | Out-Null
Write-Host "   Nginx настроен" -ForegroundColor Gray

# 7. SSL сертификат
Write-Host "[7/8] Установка SSL сертификата..." -ForegroundColor Yellow

$sslCmd = "certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN --redirect 2>&1 | tail -3"
Invoke-PlinkCommand -Command $sslCmd
Write-Host "   SSL сертификат установлен" -ForegroundColor Gray

# 8. Запуск приложения
Write-Host "[8/8] Запуск приложения..." -ForegroundColor Yellow

$startCmd = @"
cd /var/www/wodtracker
pm2 start npm --name \"mywod-tracker\" -- start
pm2 save
pm2 startup systemd -u root --hp /root -q
echo 'Приложение запущено'
"@

Invoke-PlinkCommand -Command $startCmd | Out-Null
Write-Host "   Приложение запущено" -ForegroundColor Gray

# Очистка
Remove-Item -Path $tempDir -Recurse -Force

# Финальная проверка
Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  ДЕПЛОЙ ЗАВЕРШЕН!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Проверка статуса..." -ForegroundColor Yellow

$statusCmd = "pm2 list && echo '' && curl -I http://localhost:3000 2>&1 | head -1"
$status = Invoke-PlinkCommand -Command $statusCmd
Write-Host $status -ForegroundColor Gray

Write-Host ""
Write-Host "Ваш сайт доступен:" -ForegroundColor Yellow
Write-Host "  https://$DOMAIN" -ForegroundColor Cyan
Write-Host ""
Write-Host "Для просмотра логов:" -ForegroundColor Yellow
Write-Host "  plink -pw $VPS_PASSWORD root@$VPS_IP 'pm2 logs mywod-tracker'" -ForegroundColor White
Write-Host ""
