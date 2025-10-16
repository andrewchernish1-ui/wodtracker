# Автоматическая настройка VPS для MyWOD Tracker
# Запуск: powershell -ExecutionPolicy Bypass -File setup-vps.ps1

$VPS_HOST = "95.215.8.138"
$VPS_USER = "root"
$VPS_PASSWORD = "sq8Iff0x3eXYL5"

Write-Host "=== Настройка VPS для MyWOD Tracker ===" -ForegroundColor Green
Write-Host "Подключение к $VPS_HOST..." -ForegroundColor Yellow

# Создаем команды для выполнения на VPS
$commands = @"
#!/bin/bash
set -e

echo '=== Шаг 1: Обновление системы ==='
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get upgrade -y

echo '=== Шаг 2: Установка базового софта ==='
apt-get install -y curl wget git build-essential ufw

echo '=== Шаг 3: Установка Node.js 20 ==='
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

echo '=== Шаг 4: Установка PostgreSQL ==='
apt-get install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

echo '=== Шаг 5: Создание БД ==='
sudo -u postgres psql -c \"CREATE DATABASE mywod_tracker;\" || echo \"DB already exists\"
sudo -u postgres psql -c \"CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';\" || echo \"User already exists\"
sudo -u postgres psql -c \"GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;\"
sudo -u postgres psql -c \"ALTER DATABASE mywod_tracker OWNER TO mywod_user;\"

echo '=== Шаг 6: Установка Nginx ==='
apt-get install -y nginx
systemctl start nginx
systemctl enable nginx

echo '=== Шаг 7: Установка Certbot для SSL ==='
apt-get install -y certbot python3-certbot-nginx

echo '=== Шаг 8: Настройка Firewall ==='
ufw --force enable
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

echo '=== Шаг 9: Создание директории проекта ==='
mkdir -p /var/www/mywod/logs

echo '=== Шаг 10: Генерация SSH ключа для GitHub ==='
if [ ! -f /root/.ssh/github_mywod ]; then
    ssh-keygen -t ed25519 -C \"vps@andrewchernish.ru\" -f /root/.ssh/github_mywod -N \"\"
fi

cat << 'SSHCONFIG' > /root/.ssh/config
Host github.com
  HostName github.com
  User git
  IdentityFile /root/.ssh/github_mywod
  StrictHostKeyChecking no
SSHCONFIG

chmod 600 /root/.ssh/config

echo '=== Шаг 11: Установка PM2 ==='
npm install -g pm2

echo ''
echo '==================================='
echo 'Настройка VPS завершена!'
echo '==================================='
echo ''
echo 'ВАЖНО! Скопируйте этот SSH ключ и добавьте в GitHub:'
echo ''
cat /root/.ssh/github_mywod.pub
echo ''
echo 'Добавьте его здесь: https://github.com/andrewchernish1-ui/mywod/settings/keys'
echo 'Title: VPS Deploy Key'
echo 'Отметьте: Allow write access'
echo ''
"@

# Сохраняем скрипт во временный файл
$scriptPath = "$env:TEMP\vps_setup.sh"
$commands | Out-File -FilePath $scriptPath -Encoding ASCII

Write-Host "Выполнение команд на VPS..." -ForegroundColor Yellow
Write-Host "Это займет 5-10 минут..." -ForegroundColor Cyan

# Используем plink если доступен, иначе используем ssh
$plinkPath = "C:\Program Files\PuTTY\plink.exe"
if (Test-Path $plinkPath) {
    Write-Host "Используется PuTTY plink..." -ForegroundColor Gray
    $scriptContent = Get-Content $scriptPath -Raw
    echo "yes" | & $plinkPath -ssh -batch -pw $VPS_PASSWORD "$VPS_USER@$VPS_HOST" $scriptContent
} else {
    Write-Host "Используется OpenSSH..." -ForegroundColor Gray
    Get-Content $scriptPath | ssh -o "StrictHostKeyChecking=no" -o "UserKnownHostsFile=/dev/null" "$VPS_USER@$VPS_HOST" "cat > /tmp/setup.sh && chmod +x /tmp/setup.sh && /tmp/setup.sh"
}

Write-Host ""
Write-Host "=== Настройка завершена! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Следующие шаги:" -ForegroundColor Yellow
Write-Host "1. Скопируйте SSH ключ выше" -ForegroundColor White
Write-Host "2. Добавьте его в GitHub: https://github.com/andrewchernish1-ui/mywod/settings/keys" -ForegroundColor White
Write-Host "3. Запустите: setup-vps-clone.ps1" -ForegroundColor White
