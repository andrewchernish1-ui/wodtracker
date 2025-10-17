# 🚀 Инструкция по развертыванию MyWOD Tracker на wodtracker.ru

## Вариант 1: Автоматический деплой (рекомендуется)

### Требования:
- Windows с установленным OpenSSH
- Доступ к VPS (пароль будет запрашиваться при подключении)

### Запуск:

```powershell
cd "D:\ВЕБ-сервис (лидерборд)"
powershell -ExecutionPolicy Bypass -File deploy-wodtracker.ps1
```

При запросе пароля введите: `sq8Iff0x3eXYL5`

Скрипт выполнит:
1. ✅ Создание архива проекта
2. ✅ Загрузку на VPS
3. ✅ Установку всех зависимостей (Node.js, PostgreSQL, Nginx, PM2)
4. ✅ Настройку базы данных
5. ✅ Сборку приложения
6. ✅ Настройку Nginx для wodtracker.ru
7. ✅ Установку SSL сертификата
8. ✅ Запуск приложения с PM2

Время выполнения: ~10-15 минут

---

## Вариант 2: Ручной деплой через PuTTY/SSH

Если автоматический скрипт не работает, выполните команды вручную:

### Шаг 1: Подключитесь к VPS

Используйте PuTTY или SSH клиент:
- **Host:** 95.215.8.138
- **Port:** 22
- **Username:** root
- **Password:** sq8Iff0x3eXYL5

Или в PowerShell:
```powershell
ssh root@95.215.8.138
```

### Шаг 2: Установите необходимый софт

```bash
# Обновление системы
apt update && apt upgrade -y

# Установка Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Установка PostgreSQL
apt install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

# Установка Nginx
apt install -y nginx
systemctl start nginx
systemctl enable nginx

# Установка PM2
npm install -g pm2

# Установка Certbot для SSL
apt install -y certbot python3-certbot-nginx

# Установка unzip
apt install -y unzip
```

### Шаг 3: Настройка базы данных

```bash
sudo -u postgres psql << 'PSQL'
CREATE DATABASE mywod_tracker;
CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';
GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;
ALTER DATABASE mywod_tracker OWNER TO mywod_user;

\c mywod_tracker
GRANT ALL ON SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO mywod_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO mywod_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO mywod_user;
PSQL
```

### Шаг 4: Загрузите проект на VPS

#### Вариант А: Через SCP (из Windows)

```powershell
# В PowerShell на вашем компьютере
cd "D:\ВЕБ-сервис (лидерборд)"

# Создайте архив mywodt (исключая node_modules, .next, .git)
powershell -ExecutionPolicy Bypass -File mywodt\upload-to-vps.ps1
```

#### Вариант Б: Через WinSCP

1. Скачайте WinSCP: https://winscp.net/
2. Подключитесь к VPS (95.215.8.138, root, пароль)
3. Скопируйте папку `D:\ВЕБ-сервис (лидерборд)\mywodt` в `/var/www/wodtracker`
4. НЕ копируйте папки: node_modules, .next, .git, Info

### Шаг 5: Установка проекта на VPS

```bash
cd /var/www/wodtracker

# Установка зависимостей
npm install

# Создание .env файла
cat > .env << 'ENVFILE'
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="gL8QxVzN7PjY4kW9mR1sT3uE5cA6hF2bD9iK0lM3nO6pQ"
NEXTAUTH_URL="https://wodtracker.ru"
NODE_ENV="production"
ENVFILE

# Генерация Prisma Client
npx prisma generate

# Применение миграций БД
npx prisma db push

# Сборка приложения
npm run build
```

### Шаг 6: Настройка Nginx

```bash
# Создание конфигурации для wodtracker.ru
cat > /etc/nginx/sites-available/wodtracker.ru << 'NGINX'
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
NGINX

# Активация сайта
ln -sf /etc/nginx/sites-available/wodtracker.ru /etc/nginx/sites-enabled/wodtracker.ru

# Проверка конфигурации
nginx -t

# Перезагрузка Nginx
systemctl reload nginx
```

### Шаг 7: Установка SSL сертификата

```bash
certbot --nginx -d wodtracker.ru -d www.wodtracker.ru --non-interactive --agree-tos --email admin@wodtracker.ru --redirect
```

### Шаг 8: Запуск приложения с PM2

```bash
cd /var/www/wodtracker

# Запуск приложения
pm2 start npm --name "mywod-tracker" -- start

# Сохранение конфигурации PM2
pm2 save

# Автозапуск при перезагрузке сервера
pm2 startup systemd -u root --hp /root
# Выполните команду которую покажет PM2
```

---

## Проверка работы

### 1. Проверьте статус PM2

```bash
pm2 status
pm2 logs mywod-tracker
```

### 2. Проверьте Nginx

```bash
systemctl status nginx
curl -I http://localhost:3000
```

### 3. Откройте в браузере

https://wodtracker.ru

---

## Устранение неполадок

### Проблема: "502 Bad Gateway"

**Решение:**
```bash
# Проверьте что приложение запущено
pm2 status

# Проверьте логи
pm2 logs mywod-tracker

# Перезапустите приложение
pm2 restart mywod-tracker
```

### Проблема: Ошибки базы данных

**Решение:**
```bash
cd /var/www/wodtracker

# Проверьте подключение к БД
psql -U mywod_user -d mywod_tracker -h localhost

# Пере примените миграции
npx prisma db push --force-reset
```

### Проблема: SSL сертификат не работает

**Решение:**
```bash
# Удалите старый сертификат
certbot delete --cert-name wodtracker.ru

# Получите новый
certbot --nginx -d wodtracker.ru -d www.wodtracker.ru
```

---

## Управление приложением

### Остановка приложения
```bash
pm2 stop mywod-tracker
```

### Перезапуск приложения
```bash
pm2 restart mywod-tracker
```

### Просмотр логов
```bash
pm2 logs mywod-tracker --lines 100
```

### Обновление приложения

1. Загрузите новую версию файлов на VPS
2. Выполните:

```bash
cd /var/www/wodtracker
npm install
npm run build
pm2 restart mywod-tracker
```

---

## Очистка конфликтов с andrewchernish.ru

Если wodtracker.ru все еще показывает лэндинг от andrewchernish.ru:

```bash
# Проверьте какие сайты активны
ls -la /etc/nginx/sites-enabled/

# Убедитесь что wodtracker.ru имеет свою конфигурацию
cat /etc/nginx/sites-enabled/wodtracker.ru

# Убедитесь что в default нет server_name wodtracker.ru
cat /etc/nginx/sites-enabled/default

# Если нужно, отредактируйте default чтобы убрать wodtracker.ru
nano /etc/nginx/sites-enabled/default

# Перезагрузите Nginx
nginx -t
systemctl reload nginx
```

---

## 🎉 Готово!

После выполнения всех шагов ваш сервис MyWOD Tracker будет доступен по адресу:

**https://wodtracker.ru**

Для первого входа используйте учетные данные администратора, которые были созданы при инициализации базы данных.
