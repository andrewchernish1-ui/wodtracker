#!/bin/bash

cd /var/www/wodtracker

echo "Запуск приложения MyWOD Tracker..."

# Останавливаем если запущено
pm2 stop mywod-tracker 2>/dev/null || true
pm2 delete mywod-tracker 2>/dev/null || true

# Запускаем
pm2 start npm --name "mywod-tracker" -- start

# Сохраняем конфигурацию
pm2 save

# Настраиваем автозапуск
pm2 startup systemd -u root --hp /root

echo ""
echo "======================================"
echo "Приложение запущено!"
echo "======================================"
echo ""
pm2 status
echo ""
echo "Сайт доступен: https://wodtracker.ru"
echo ""
echo "Просмотр логов: pm2 logs mywod-tracker"
