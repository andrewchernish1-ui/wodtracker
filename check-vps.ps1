# Скрипт для проверки текущей конфигурации VPS

$VPS_IP = "95.215.8.138"
$VPS_USER = "root"
$VPS_PASSWORD = "sq8Iff0x3eXYL5"

Write-Host "Подключение к VPS..." -ForegroundColor Cyan

# Команды для проверки
$commands = @(
    "echo '=== Проверка Nginx конфигурации ==='"
    "ls -la /etc/nginx/sites-enabled/"
    "echo '=== Конфигурационные файлы Nginx ==='"
    "cat /etc/nginx/sites-enabled/* 2>/dev/null || echo 'Нет конфигураций'"
    "echo '=== Проверка запущенных процессов Node.js ==='"
    "ps aux | grep node || echo 'Node.js процессы не найдены'"
    "echo '=== Проверка PM2 процессов ==='"
    "pm2 list 2>/dev/null || echo 'PM2 не установлен или нет процессов'"
    "echo '=== Проверка установленного софта ==='"
    "which node && node --version || echo 'Node.js не установлен'"
    "which nginx && nginx -v 2>&1 || echo 'Nginx не установлен'"
    "which psql && psql --version || echo 'PostgreSQL не установлен'"
    "echo '=== Проверка портов ==='"
    "netstat -tuln | grep -E ':(80|443|3000|5432)' || echo 'Порты не прослушиваются'"
    "echo '=== Проверка домашних директорий ==='"
    "ls -la /var/www/ 2>/dev/null || echo '/var/www не существует'"
    "ls -la /home/ || echo 'Ошибка при чтении /home'"
)

$commandString = $commands -join "; "

# Используем plink (из PuTTY) если доступен, иначе используем ssh с expect-подобным поведением
if (Get-Command plink -ErrorAction SilentlyContinue) {
    echo y | plink -ssh -l $VPS_USER -pw $VPS_PASSWORD $VPS_IP $commandString
} else {
    Write-Host "Используется стандартный SSH (может потребоваться ручной ввод пароля)..." -ForegroundColor Yellow
    
    # Создаем временный скрипт для SSH
    $sshScript = @"
#!/bin/bash
$commandString
"@
    
    $sshScript | ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 ${VPS_USER}@${VPS_IP} "bash -s"
}

Write-Host "`n=== Проверка завершена ===" -ForegroundColor Green
