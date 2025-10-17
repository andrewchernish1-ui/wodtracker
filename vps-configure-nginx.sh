#!/bin/bash

DOMAIN="wodtracker.ru"

echo "Настройка Nginx для $DOMAIN..."

# Создаем конфигурацию
cat > /etc/nginx/sites-available/$DOMAIN << 'NGINXCONF'
server {
    listen 80;
    server_name wodtracker.ru www.wodtracker.ru;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 10M;
}
NGINXCONF

# Активируем конфигурацию
ln -sf /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN

# Проверяем конфигурацию
if nginx -t; then
    echo "Конфигурация Nginx корректна"
    systemctl reload nginx
    echo "Nginx перезагружен"
else
    echo "ОШИБКА: Конфигурация Nginx некорректна!"
    exit 1
fi

echo ""
echo "Настройка SSL сертификата..."
certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN --redirect

echo ""
echo "Nginx настроен для $DOMAIN"
