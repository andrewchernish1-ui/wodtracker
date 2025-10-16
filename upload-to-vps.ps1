# Скрипт для загрузки проекта напрямую на VPS (без Git)
# Запуск: powershell -ExecutionPolicy Bypass -File upload-to-vps.ps1

$VPS_HOST = "95.215.8.138"
$VPS_USER = "root"
$PROJECT_DIR = "D:\ВЕБ-сервис (лидерборд)\mywodt"

Write-Host "=== Загрузка MyWOD Tracker на VPS ===" -ForegroundColor Green
Write-Host ""

# Проверяем наличие ssh
try {
    $sshVersion = ssh -V 2>&1
    Write-Host "OpenSSH найден: $sshVersion" -ForegroundColor Gray
} catch {
    Write-Host "ОШИБКА: OpenSSH не найден!" -ForegroundColor Red
    Write-Host "Установите OpenSSH:" -ForegroundColor Yellow
    Write-Host "Settings → Apps → Optional Features → Add OpenSSH Client" -ForegroundColor White
    exit 1
}

Write-Host "Создание архива проекта..." -ForegroundColor Yellow

# Создаем временную директорию для архива
$tempDir = "$env:TEMP\mywod_deploy"
$zipFile = "$tempDir\mywod.zip"

if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

# Создаем список файлов для исключения
$excludePatterns = @(
    "node_modules",
    ".next",
    ".git",
    "Info",
    ".env.local",
    "VPS logs",
    "*.log",
    "logs"
)

Write-Host "Копирование файлов..." -ForegroundColor Yellow

# Копируем файлы исключая ненужные
$sourceDir = $PROJECT_DIR
$destDir = "$tempDir\mywod"

# Создаем целевую директорию
New-Item -ItemType Directory -Path $destDir -Force | Out-Null

# Рекурсивное копирование с исключениями
function Copy-FilesExcluding {
    param($Source, $Destination, $Exclude)
    
    Get-ChildItem -Path $Source -Recurse | ForEach-Object {
        $shouldExclude = $false
        foreach ($pattern in $Exclude) {
            if ($_.FullName -like "*$pattern*") {
                $shouldExclude = $true
                break
            }
        }
        
        if (-not $shouldExclude) {
            $targetPath = $_.FullName.Replace($Source, $Destination)
            $targetDir = Split-Path -Parent $targetPath
            
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }
            
            if (-not $_.PSIsContainer) {
                Copy-Item -Path $_.FullName -Destination $targetPath -Force
            }
        }
    }
}

Copy-FilesExcluding -Source $sourceDir -Destination $destDir -Exclude $excludePatterns

Write-Host "Создание ZIP архива..." -ForegroundColor Yellow
Compress-Archive -Path "$tempDir\mywod\*" -DestinationPath $zipFile -Force

Write-Host "Загрузка на VPS..." -ForegroundColor Yellow
scp -o "StrictHostKeyChecking=no" $zipFile "${VPS_USER}@${VPS_HOST}:/tmp/"

Write-Host "Распаковка на VPS..." -ForegroundColor Yellow

$commands = @"
cd /var/www
rm -rf mywod
mkdir -p mywod
cd mywod
unzip -q /tmp/mywod.zip
rm /tmp/mywod.zip
echo "Файлы загружены успешно!"
ls -la
"@

$commands | ssh -o "StrictHostKeyChecking=no" "${VPS_USER}@${VPS_HOST}" "bash -s"

# Очистка временных файлов
Remove-Item -Path $tempDir -Recurse -Force

Write-Host ""
Write-Host "=== Файлы загружены на VPS! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Теперь выполните на VPS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "cd /var/www/mywod" -ForegroundColor White
Write-Host "npm install" -ForegroundColor White
Write-Host "" 
Write-Host "# Создайте .env файл" -ForegroundColor Gray
Write-Host 'NEXT_SECRET=$(openssl rand -base64 32)' -ForegroundColor White
Write-Host 'cat << ENVFILE > .env' -ForegroundColor White
Write-Host 'DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"' -ForegroundColor White
Write-Host 'NEXTAUTH_SECRET="$NEXT_SECRET"' -ForegroundColor White
Write-Host 'NEXTAUTH_URL="https://andrewchernish.ru/mywod"' -ForegroundColor White
Write-Host 'NODE_ENV="production"' -ForegroundColor White
Write-Host 'ENVFILE' -ForegroundColor White
Write-Host ""
Write-Host "npx prisma generate" -ForegroundColor White
Write-Host "npx prisma migrate deploy" -ForegroundColor White
Write-Host "npm run build" -ForegroundColor White
Write-Host "pm2 start ecosystem.config.js" -ForegroundColor White
Write-Host "pm2 startup" -ForegroundColor White
Write-Host "pm2 save" -ForegroundColor White
Write-Host ""
