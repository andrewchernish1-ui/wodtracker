# Простой деплой MyWOD Tracker на wodtracker.ru
# Требует: WinSCP или PuTTY

$VPS_IP = "95.215.8.138"
$VPS_USER = "root"
$PROJECT_DIR = "D:\ВЕБ-сервис (лидерборд)\mywodt"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  MyWOD Tracker - Простой деплой" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Этот скрипт создаст архив проекта." -ForegroundColor Yellow
Write-Host "Затем вам нужно будет:" -ForegroundColor Yellow
Write-Host "  1. Загрузить архив на VPS" -ForegroundColor White
Write-Host "  2. Выполнить команды установки" -ForegroundColor White
Write-Host ""

# Создаем архив
Write-Host "[1/2] Создание архива проекта..." -ForegroundColor Yellow

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$tempDir = "D:\ВЕБ-сервис (лидерборд)\deploy_$timestamp"
$zipFile = "$tempDir\mywod.zip"

if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

$destDir = "$tempDir\mywod"
New-Item -ItemType Directory -Path $destDir -Force | Out-Null

# Исключаемые папки
$excludePatterns = @('node_modules', '.next', '.git', 'Info', '.env', 'logs', 'TZ', 'VPS logs')

Write-Host "   Копирование файлов (исключая node_modules, .next, .git)..." -ForegroundColor Gray

Get-ChildItem -Path $PROJECT_DIR -Recurse | Where-Object {
    $path = $_.FullName
    $shouldInclude = $true
    
    foreach ($pattern in $excludePatterns) {
        if ($path -like "*\$pattern\*" -or $path -like "*\$pattern") {
            $shouldInclude = $false
            break
        }
    }
    
    $shouldInclude -and (-not $_.PSIsContainer)
} | ForEach-Object {
    $targetPath = $_.FullName.Replace($PROJECT_DIR, $destDir)
    $targetDir = Split-Path -Parent $targetPath
    
    if (-not (Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    Copy-Item -Path $_.FullName -Destination $targetPath -Force
}

Write-Host "   Создание ZIP архива..." -ForegroundColor Gray
Compress-Archive -Path "$destDir\*" -DestinationPath $zipFile -Force

# Копируем bash скрипты
Write-Host ""
Write-Host "[2/2] Подготовка скриптов установки..." -ForegroundColor Yellow

Copy-Item -Path "D:\ВЕБ-сервис (лидерборд)\vps-install.sh" -Destination "$tempDir\" -Force
Copy-Item -Path "D:\ВЕБ-сервис (лидерборд)\vps-configure-nginx.sh" -Destination "$tempDir\" -Force
Copy-Item -Path "D:\ВЕБ-сервис (лидерборд)\vps-start-app.sh" -Destination "$tempDir\" -Force

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Файлы подготовлены!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Папка с файлами:" -ForegroundColor Yellow
Write-Host "  $tempDir" -ForegroundColor Cyan
Write-Host ""
Write-Host "Файлы для загрузки:" -ForegroundColor Yellow
Write-Host "  - mywod.zip (проект)" -ForegroundColor White
Write-Host "  - vps-install.sh (установка)" -ForegroundColor White
Write-Host "  - vps-configure-nginx.sh (настройка Nginx)" -ForegroundColor White
Write-Host "  - vps-start-app.sh (запуск)" -ForegroundColor White
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "СЛЕДУЮЩИЕ ШАГИ:" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Вариант А: Использовать WinSCP" -ForegroundColor Yellow
Write-Host "  1. Скачайте WinSCP: https://winscp.net/" -ForegroundColor White
Write-Host "  2. Подключитесь к VPS:" -ForegroundColor White
Write-Host "     Host: $VPS_IP" -ForegroundColor Gray
Write-Host "     User: $VPS_USER" -ForegroundColor Gray
Write-Host "     Password: sq8Iff0x3eXYL5" -ForegroundColor Gray
Write-Host "  3. Загрузите все 4 файла в /tmp/" -ForegroundColor White
Write-Host "  4. Откройте PuTTY или SSH и выполните:" -ForegroundColor White
Write-Host ""
Write-Host "     cd /tmp" -ForegroundColor Cyan
Write-Host "     chmod +x *.sh" -ForegroundColor Cyan
Write-Host "     ./vps-install.sh" -ForegroundColor Cyan
Write-Host "     ./vps-configure-nginx.sh" -ForegroundColor Cyan
Write-Host "     ./vps-start-app.sh" -ForegroundColor Cyan
Write-Host ""
Write-Host "Вариант Б: Использовать SCP команду" -ForegroundColor Yellow
Write-Host "  Скопируйте и вставьте эти команды в PowerShell:" -ForegroundColor White
Write-Host ""
Write-Host "  cd `"$tempDir`"" -ForegroundColor Cyan
Write-Host "  scp mywod.zip vps-install.sh vps-configure-nginx.sh vps-start-app.sh ${VPS_USER}@${VPS_IP}:/tmp/" -ForegroundColor Cyan
Write-Host "  ssh ${VPS_USER}@${VPS_IP}" -ForegroundColor Cyan
Write-Host ""
Write-Host "  # Затем на VPS выполните:" -ForegroundColor Gray
Write-Host "  cd /tmp" -ForegroundColor Cyan
Write-Host "  chmod +x *.sh" -ForegroundColor Cyan
Write-Host "  ./vps-install.sh" -ForegroundColor Cyan
Write-Host "  ./vps-configure-nginx.sh" -ForegroundColor Cyan
Write-Host "  ./vps-start-app.sh" -ForegroundColor Cyan
Write-Host ""
Write-Host "Пароль для подключения: sq8Iff0x3eXYL5" -ForegroundColor Yellow
Write-Host ""

# Открываем папку
explorer $tempDir

Write-Host "Deploy files folder opened" -ForegroundColor Green
Write-Host ""
