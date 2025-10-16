# MyWOD Tracker - Production Deployment Guide

## 📋 Оглавление

1. [Предварительные требования](#предварительные-требования)
2. [Подготовка к деплою](#подготовка-к-деплою)
3. [Варианты хостинга](#варианты-хостинга)
4. [Деплой на VPS (Ubuntu/Debian)](#деплой-на-vps-ubuntudebian)
5. [Деплой на Vercel](#деплой-на-vercel)
6. [Настройка базы данных](#настройка-базы-данных)
7. [SSL сертификат](#ssl-сертификат)
8. [Мониторинг и бэкапы](#мониторинг-и-бэкапы)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 Предварительные требования

### Необходимые инструменты:
- Node.js 18+ (рекомендуется 20 LTS)
- PostgreSQL 14+
- Git
- npm или pnpm

### Для VPS деплоя дополнительно:
- SSH доступ к серверу
- Базовые знания Linux
- Nginx или другой reverse proxy
- PM2 или systemd для управления процессами

---

## 🚀 Подготовка к деплою

### 1. Клонирование репозитория

```bash
git clone <your-repo-url>
cd mywodt
```

### 2. Установка зависимостей

```bash
npm install
```

### 3. Настройка переменных окружения

```bash
# Скопируйте пример
cp .env.example .env

# Отредактируйте .env файл
nano .env
```

**Обязательные изменения:**

```env
# Генерируйте новый секрет для production
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Укажите ваш домен
NEXTAUTH_URL="https://yourdomain.com"

# Подключите production БД
DATABASE_URL="postgresql://user:password@host:5432/dbname?schema=public&sslmode=require"
```

### 4. Генерация Prisma Client

```bash
npx prisma generate
```

### 5. Запуск миграций

```bash
npx prisma migrate deploy
```

### 6. (Опционально) Seed данных

```bash
# Только для тестирования! Не используйте в production с реальными данными
npm run db:seed
```

### 7. Production build

```bash
npm run build
```

### 8. Тест production сборки локально

```bash
npm start
```

Откройте http://localhost:3000 и убедитесь, что всё работает.

---

## 🌐 Варианты хостинга

### 1. **Vercel** (Рекомендуется для быстрого старта)
✅ Автоматический CI/CD  
✅ Бесплатный SSL  
✅ CDN из коробки  
✅ Serverless функции  
⚠️ Нужна внешняя БД (Neon, Supabase, Railway)

### 2. **VPS (Digital Ocean, Hetzner, Linode)**
✅ Полный контроль  
✅ Предсказуемая стоимость  
✅ Собственная БД  
⚠️ Требует настройки и поддержки

### 3. **Railway / Render**
✅ Проще чем VPS  
✅ Встроенная БД  
✅ Автоматический деплой из Git  
⚠️ Может быть дороже

---

## 🖥 Деплой на VPS (Ubuntu/Debian)

### Шаг 1: Подготовка сервера

```bash
# Подключитесь к серверу
ssh root@your-server-ip

# Обновите систему
apt update && apt upgrade -y

# Установите Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Установите PostgreSQL
apt install -y postgresql postgresql-contrib

# Установите Nginx
apt install -y nginx

# Установите PM2 глобально
npm install -g pm2

# Установите certbot для SSL
apt install -y certbot python3-certbot-nginx
```

### Шаг 2: Настройка PostgreSQL

```bash
# Войдите в PostgreSQL
sudo -u postgres psql

# Создайте БД и пользователя
CREATE DATABASE mywod_tracker;
CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;
\q

# Включите PostgreSQL при загрузке
systemctl enable postgresql
```

### Шаг 3: Клонирование и настройка проекта

```bash
# Создайте пользователя для приложения
adduser --disabled-password mywod

# Переключитесь на пользователя
su - mywod

# Клонируйте репозиторий
git clone <your-repo-url> app
cd app

# Установите зависимости
npm install

# Создайте .env файл
nano .env
```

**.env для production:**

```env
DATABASE_URL="postgresql://mywod_user:your_secure_password@localhost:5432/mywod_tracker?schema=public&sslmode=require"
NEXTAUTH_SECRET="<generate-with-openssl-rand-base64-32>"
NEXTAUTH_URL="https://yourdomain.com"
NODE_ENV="production"
```

```bash
# Сгенерируйте Prisma Client
npx prisma generate

# Запустите миграции
npx prisma migrate deploy

# Соберите приложение
npm run build
```

### Шаг 4: Настройка PM2

```bash
# Создайте ecosystem файл
nano ecosystem.config.js
```

```javascript
module.exports = {
  apps: [{
    name: 'mywod-tracker',
    script: 'npm',
    args: 'start',
    cwd: '/home/mywod/app',
    instances: 2,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    max_memory_restart: '500M',
    error_file: '/home/mywod/logs/error.log',
    out_file: '/home/mywod/logs/out.log',
    time: true
  }]
}
```

```bash
# Создайте папку для логов
mkdir -p /home/mywod/logs

# Запустите приложение
pm2 start ecosystem.config.js

# Сохраните конфигурацию PM2
pm2 save

# Настройте автозапуск
pm2 startup
# Выполните команду, которую покажет PM2

# Выйдите из пользователя mywod
exit
```

### Шаг 5: Настройка Nginx

```bash
# Создайте конфиг для сайта
nano /etc/nginx/sites-available/mywod-tracker
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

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

    # Увеличьте таймауты для длинных запросов
    proxy_connect_timeout 60s;
    proxy_send_timeout 60s;
    proxy_read_timeout 60s;

    # Ограничение размера загрузки
    client_max_body_size 10M;
}
```

```bash
# Активируйте сайт
ln -s /etc/nginx/sites-available/mywod-tracker /etc/nginx/sites-enabled/

# Проверьте конфигурацию
nginx -t

# Перезапустите Nginx
systemctl restart nginx
```

### Шаг 6: Настройка SSL с Let's Encrypt

```bash
# Получите SSL сертификат
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Certbot автоматически обновит конфиг Nginx
# Проверьте автообновление
certbot renew --dry-run
```

### Шаг 7: Настройка Firewall

```bash
# Установите UFW
apt install -y ufw

# Разрешите SSH, HTTP, HTTPS
ufw allow ssh
ufw allow 'Nginx Full'

# Включите firewall
ufw enable

# Проверьте статус
ufw status
```

---

## ☁️ Деплой на Vercel

### 1. Подготовка базы данных

Вам нужна внешняя PostgreSQL база. Варианты:
- **Neon** (https://neon.tech) - бесплатный tier, рекомендуется
- **Supabase** (https://supabase.com) - бесплатный tier
- **Railway** (https://railway.app)

Получите connection string и добавьте в .env:
```env
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
```

### 2. Пуш в GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo-url>
git push -u origin main
```

### 3. Импорт в Vercel

1. Зайдите на https://vercel.com
2. Нажмите "Add New Project"
3. Импортируйте ваш GitHub репозиторий
4. Настройте Environment Variables:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (автоматически заполнится Vercel URL)
5. Deploy!

### 4. Запуск миграций

После первого деплоя:

```bash
# Локально, подключившись к production БД
DATABASE_URL="<production-url>" npx prisma migrate deploy
```

### 5. (Опционально) Свой домен

1. В Vercel: Settings → Domains
2. Добавьте ваш домен
3. Настройте DNS записи у вашего регистратора
4. Обновите `NEXTAUTH_URL` в Environment Variables

---

## 🗄 Настройка базы данных

### Важные настройки PostgreSQL для production:

```sql
-- Увеличьте max_connections если много пользователей
ALTER SYSTEM SET max_connections = 100;

-- Настройте shared_buffers (25% от RAM)
ALTER SYSTEM SET shared_buffers = '2GB';

-- Перезапустите PostgreSQL
```

### Бэкапы БД

```bash
# Создайте скрипт бэкапа
nano /home/mywod/backup.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/mywod/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

pg_dump -U mywod_user mywod_tracker | gzip > $BACKUP_DIR/backup_$DATE.sql.gz

# Удаляйте бэкапы старше 7 дней
find $BACKUP_DIR -type f -mtime +7 -delete
```

```bash
# Сделайте скрипт исполняемым
chmod +x /home/mywod/backup.sh

# Добавьте в crontab (каждый день в 3:00)
crontab -e
0 3 * * * /home/mywod/backup.sh
```

---

## 📊 Мониторинг и бэкапы

### Логи PM2

```bash
# Просмотр логов
pm2 logs mywod-tracker

# Мониторинг в реальном времени
pm2 monit

# Статус процессов
pm2 status
```

### Мониторинг сервера

Установите monitoring tools:

```bash
# htop для мониторинга ресурсов
apt install htop

# Запустите
htop
```

### Настройка уведомлений

Рекомендуется использовать:
- **UptimeRobot** (https://uptimerobot.com) - бесплатный мониторинг uptime
- **Sentry** (https://sentry.io) - отслеживание ошибок
- **LogTail** (https://logtail.com) - агрегация логов

---

## 🔧 Troubleshooting

### Проблема: "ECONNREFUSED" при подключении к БД

**Решение:**
1. Проверьте что PostgreSQL запущен: `systemctl status postgresql`
2. Проверьте connection string в .env
3. Убедитесь что порт 5432 открыт: `netstat -tuln | grep 5432`

### Проблема: 502 Bad Gateway от Nginx

**Решение:**
1. Проверьте что приложение запущено: `pm2 status`
2. Проверьте логи: `pm2 logs mywod-tracker`
3. Проверьте порт: `netstat -tuln | grep 3000`

### Проблема: Session/JWT errors

**Решение:**
1. Убедитесь что `NEXTAUTH_SECRET` установлен в .env
2. Проверьте что `NEXTAUTH_URL` соответствует вашему домену
3. Перезапустите приложение: `pm2 restart mywod-tracker`

### Проблема: Медленная работа приложения

**Решение:**
1. Проверьте индексы БД: `EXPLAIN ANALYZE <query>`
2. Увеличьте instances PM2
3. Настройте connection pooling для Prisma
4. Добавьте caching (Redis)

---

## 📚 Дополнительные ресурсы

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Prisma Production Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [Nginx Optimization](https://www.nginx.com/blog/tuning-nginx/)
- [PostgreSQL Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)

---

**Успешного деплоя! 🚀**

Если возникли проблемы, проверьте логи и обратитесь к разделу Troubleshooting.
