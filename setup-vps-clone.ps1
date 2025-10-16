# Клонирование проекта и запуск на VPS
# Запуск ПОСЛЕ добавления SSH ключа в GitHub!

$VPS_HOST = "95.215.8.138"
$VPS_USER = "root"

Write-Host "=== Клонирование и запуск проекта ===" -ForegroundColor Green

$commands = @"
#!/bin/bash
set -e

echo '=== Шаг 1: Проверка подключения к GitHub ==='
ssh -T git@github.com || echo 'GitHub connection OK'

echo '=== Шаг 2: Клонирование проекта ==='
cd /var/www
if [ -d "mywod" ]; then
    echo 'Директория существует, обновляем...'
    cd mywod
    git pull
else
    git clone git@github.com:andrewchernish1-ui/mywod.git
    cd mywod
fi

echo '=== Шаг 3: Создание .env файла ==='
NEXT_SECRET=\$(openssl rand -base64 32)
cat << ENVFILE > /var/www/mywod/.env
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="\$NEXT_SECRET"
NEXTAUTH_URL="https://andrewchernish.ru/mywod"
NODE_ENV="production"
ENVFILE

echo '=== Шаг 4: Установка зависимостей ==='
npm install

echo '=== Шаг 5: Генерация Prisma Client ==='
npx prisma generate

echo '=== Шаг 6: Применение миграций ==='
npx prisma migrate deploy

echo '=== Шаг 7: Сборка проекта ==='
npm run build

echo '=== Шаг 8: Запуск через PM2 ==='
pm2 start ecosystem.config.js
pm2 startup
pm2 save

echo '=== Шаг 9: Настройка Nginx ==='
cat << 'NGINXCONF' > /etc/nginx/sites-available/mywod
server {
    listen 80;
    server_name andrewchernish.ru www.andrewchernish.ru;

    location /mywod {
        rewrite ^/mywod(/.*)$ \$1 break;
        rewrite ^/mywod$ / break;

        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header X-Forwarded-Prefix /mywod;
        proxy_cache_bypass \$http_upgrade;

        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /mywod/_next/ {
        proxy_pass http://localhost:3000/_next/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
        
        expires 365d;
        add_header Cache-Control \"public, immutable\";
    }

    location /mywod/api/ {
        rewrite ^/mywod/api/(.*) /api/\$1 break;
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    client_max_body_size 10M;
}
NGINXCONF

ln -sf /etc/nginx/sites-available/mywod /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

echo '=== Шаг 10: Настройка SSL ==='
certbot --nginx -d andrewchernish.ru -d www.andrewchernish.ru --non-interactive --agree-tos --email andrew@andrewchernish.ru --redirect || echo 'SSL setup skipped or failed'

echo ''
echo '==================================='
echo 'Деплой завершен!'
echo '==================================='
echo ''
echo 'Приложение доступно по адресу:'
echo 'https://andrewchernish.ru/mywod'
echo ''
pm2 status
"@

Write-Host "Выполнение команд на VPS..." -ForegroundColor Yellow

# Используем ssh
$scriptContent = $commands
$scriptContent | ssh -o "StrictHostKeyChecking=no" "$VPS_USER@$VPS_HOST" "bash -s"

Write-Host ""
Write-Host "=== Готово! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Ваше приложение доступно по адресу:" -ForegroundColor Yellow
Write-Host "https://andrewchernish.ru/mywod" -ForegroundColor Cyan
Write-Host ""
Write-Host "Для автодеплоя добавьте GitHub Secrets:" -ForegroundColor Yellow
Write-Host "https://github.com/andrewchernish1-ui/mywod/settings/secrets/actions" -ForegroundColor White
Write-Host ""
Write-Host "Добавьте:" -ForegroundColor White
Write-Host "VPS_HOST = 95.215.8.138" -ForegroundColor Gray
Write-Host "VPS_USER = root" -ForegroundColor Gray
Write-Host "VPS_PASSWORD = sq8Iff0x3eXYL5" -ForegroundColor Gray
Write-Host "VPS_PORT = 22" -ForegroundColor Gray
