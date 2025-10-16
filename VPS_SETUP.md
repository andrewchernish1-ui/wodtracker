# 🚀 Настройка VPS для MyWOD Tracker

## Информация о сервере
- **IP:** 95.215.8.138
- **ОС:** Ubuntu 24.04 LTS
- **Домен:** andrewchernish.ru/mywod
- **GitHub:** https://github.com/andrewchernish1-ui/mywod

---

## 📋 Шаг 1: Подключение к VPS

```bash
ssh root@95.215.8.138
```

Пароль: `sq8Iff0x3eXYL5`

---

## 🔧 Шаг 2: Обновление системы и установка базового софта

```bash
# Обновите систему
apt update && apt upgrade -y

# Установите базовые утилиты
apt install -y curl wget git build-essential ufw
```

---

## 📦 Шаг 3: Установка Node.js 20 LTS

```bash
# Добавьте NodeSource репозиторий
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -

# Установите Node.js
apt install -y nodejs

# Проверьте версию
node --version  # должно быть v20.x.x
npm --version   # должно быть 10.x.x
```

---

## 🗄 Шаг 4: Установка и настройка PostgreSQL

```bash
# Установите PostgreSQL
apt install -y postgresql postgresql-contrib

# Запустите PostgreSQL
systemctl start postgresql
systemctl enable postgresql

# Создайте базу данных и пользователя
sudo -u postgres psql << EOF
CREATE DATABASE mywod_tracker;
CREATE USER mywod_user WITH ENCRYPTED PASSWORD 'MeW0d_Secur3_P@ssw0rd_2024';
GRANT ALL PRIVILEGES ON DATABASE mywod_tracker TO mywod_user;
ALTER DATABASE mywod_tracker OWNER TO mywod_user;
\q
EOF

# Проверьте подключение
sudo -u postgres psql -c "\l" | grep mywod_tracker
```

**Сохраните connection string:**
```
postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public
```

---

## 🌐 Шаг 5: Установка Nginx

```bash
# Установите Nginx
apt install -y nginx

# Запустите и включите автозапуск
systemctl start nginx
systemctl enable nginx

# Проверьте статус
systemctl status nginx
```

---

## 🔥 Шаг 6: Настройка Firewall

```bash
# Разрешите SSH, HTTP, HTTPS
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp

# Включите firewall
ufw --force enable

# Проверьте статус
ufw status
```

---

## 📁 Шаг 7: Создание директории для проекта

```bash
# Создайте директорию
mkdir -p /var/www/mywod

# Перейдите в неё
cd /var/www/mywod
```

---

## 🔑 Шаг 8: Настройка GitHub SSH ключа

```bash
# Сгенерируйте SSH ключ (нажимайте Enter на всех вопросах)
ssh-keygen -t ed25519 -C "vps@andrewchernish.ru" -f /root/.ssh/github_mywod

# Выведите публичный ключ
cat /root/.ssh/github_mywod.pub
```

**Скопируйте вывод и добавьте в GitHub:**
1. Откройте https://github.com/andrewchernish1-ui/mywod/settings/keys
2. Нажмите "Add deploy key"
3. Title: "VPS Deploy Key"
4. Key: вставьте скопированный ключ
5. ✅ Allow write access (важно!)
6. Нажмите "Add key"

```bash
# Настройте SSH config
cat << 'EOF' > /root/.ssh/config
Host github.com
  HostName github.com
  User git
  IdentityFile /root/.ssh/github_mywod
  StrictHostKeyChecking no
EOF

chmod 600 /root/.ssh/config

# Проверьте подключение к GitHub
ssh -T git@github.com
# Должно вывести: Hi andrewchernish1-ui! You've successfully authenticated...
```

---

## 📥 Шаг 9: Клонирование проекта

```bash
# Клонируйте репозиторий
cd /var/www
git clone git@github.com:andrewchernish1-ui/mywod.git

# Перейдите в директорию проекта
cd /var/www/mywod

# Проверьте что файлы на месте
ls -la
```

---

## ⚙️ Шаг 10: Настройка проекта

```bash
# Установите зависимости
npm install

# Создайте .env файл
cat << 'EOF' > /var/www/mywod/.env
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="https://andrewchernish.ru/mywod"
NODE_ENV="production"
EOF

# Замените NEXTAUTH_SECRET на реальный
NEXT_SECRET=$(openssl rand -base64 32)
sed -i "s|\$(openssl rand -base64 32)|$NEXT_SECRET|" /var/www/mywod/.env

# Проверьте .env
cat /var/www/mywod/.env

# Сгенерируйте Prisma Client
npx prisma generate

# Примените миграции
npx prisma migrate deploy

# Соберите проект
npm run build
```

---

## 🚀 Шаг 11: Установка и настройка PM2

```bash
# Установите PM2 глобально
npm install -g pm2

# Создайте директорию для логов
mkdir -p /var/www/mywod/logs

# Запустите приложение
cd /var/www/mywod
pm2 start ecosystem.config.js

# Проверьте статус
pm2 status

# Настройте автозапуск при перезагрузке
pm2 startup
# Выполните команду, которую покажет PM2

pm2 save

# Просмотр логов
pm2 logs mywod-tracker
```

---

## 🌍 Шаг 12: Настройка Nginx для поддомена

```bash
# Создайте конфиг для сайта
cat << 'EOF' > /etc/nginx/sites-available/mywod
server {
    listen 80;
    server_name andrewchernish.ru;

    # Редирект с www на без www (опционально)
    if ($host = www.andrewchernish.ru) {
        return 301 https://andrewchernish.ru$request_uri;
    }

    # Основной сайт (если есть)
    location / {
        root /var/www/html;
        index index.html index.htm;
        try_files $uri $uri/ =404;
    }

    # MyWOD приложение
    location /mywod {
        # Убираем /mywod из пути при проксировании
        rewrite ^/mywod(/.*)$ $1 break;
        rewrite ^/mywod$ / break;

        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Prefix /mywod;
        proxy_cache_bypass $http_upgrade;

        # Таймауты
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Статические файлы Next.js
    location /mywod/_next/ {
        proxy_pass http://localhost:3000/_next/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # Кэширование статики
        expires 365d;
        add_header Cache-Control "public, immutable";
    }

    # API endpoints
    location /mywod/api/ {
        rewrite ^/mywod/api/(.*) /api/$1 break;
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

    # Максимальный размер загрузки
    client_max_body_size 10M;
}
EOF

# Активируйте конфигурацию
ln -sf /etc/nginx/sites-available/mywod /etc/nginx/sites-enabled/

# Проверьте конфигурацию
nginx -t

# Перезапустите Nginx
systemctl reload nginx
```

---

## 🔒 Шаг 13: Настройка SSL сертификата

```bash
# Установите Certbot
apt install -y certbot python3-certbot-nginx

# Получите SSL сертификат
certbot --nginx -d andrewchernish.ru -d www.andrewchernish.ru

# Следуйте инструкциям:
# 1. Введите email
# 2. Согласитесь с условиями (Y)
# 3. Выберите опцию 2 (Redirect HTTP to HTTPS)

# Проверьте автообновление
certbot renew --dry-run
```

---

## ✅ Шаг 14: Проверка работы

```bash
# Проверьте что приложение работает
pm2 status

# Проверьте логи
pm2 logs mywod-tracker --lines 50

# Откройте в браузере
# http://andrewchernish.ru/mywod (или https после SSL)
```

---

## 🔄 Настройка автодеплоя через GitHub Actions

### На локальной машине:

1. **Добавьте secrets в GitHub репозиторий:**
   - Откройте: https://github.com/andrewchernish1-ui/mywod/settings/secrets/actions
   - Добавьте следующие secrets:
     - `VPS_HOST`: `95.215.8.138`
     - `VPS_USER`: `root`
     - `VPS_PASSWORD`: `sq8Iff0x3eXYL5`
     - `VPS_PORT`: `22`

2. **Push проекта в GitHub:**

```bash
# На вашей локальной машине
cd "D:\ВЕБ-сервис (лидерборд)\mywodt"

# Инициализируйте git (если не сделано)
git init

# Добавьте remote
git remote add origin git@github.com:andrewchernish1-ui/mywod.git

# Добавьте файлы
git add .

# Создайте коммит
git commit -m "Initial commit - MyWOD Tracker production ready

Co-authored-by: factory-droid[bot] <138933559+factory-droid[bot]@users.noreply.github.com>"

# Push в GitHub
git push -u origin main
```

**После push GitHub Actions автоматически задеплоит изменения на VPS!**

---

## 🎯 Как работает автодеплой:

1. Вы коммитите изменения локально в VSCode
2. Делаете `git push`
3. GitHub Actions автоматически:
   - Подключается к VPS
   - Делает `git pull`
   - Устанавливает зависимости
   - Запускает миграции
   - Собирает проект
   - Перезапускает PM2

**Всё происходит автоматически в течение 1-2 минут!**

---

## 📊 Полезные команды для управления

```bash
# PM2 команды
pm2 status                    # Статус приложения
pm2 logs mywod-tracker        # Просмотр логов
pm2 restart mywod-tracker     # Перезапуск
pm2 stop mywod-tracker        # Остановка
pm2 delete mywod-tracker      # Удаление из PM2

# Просмотр логов Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Проверка БД
sudo -u postgres psql mywod_tracker -c "SELECT * FROM \"User\";"

# Обновление вручную (если нужно)
cd /var/www/mywod
git pull
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
pm2 restart mywod-tracker
```

---

## 🔍 Troubleshooting

### Проблема: Приложение не запускается

```bash
# Проверьте логи
pm2 logs mywod-tracker --err

# Проверьте .env файл
cat /var/www/mywod/.env

# Проверьте подключение к БД
cd /var/www/mywod
npx prisma db pull
```

### Проблема: 502 Bad Gateway

```bash
# Проверьте что приложение работает
pm2 status

# Проверьте порт 3000
netstat -tuln | grep 3000

# Перезапустите приложение
pm2 restart mywod-tracker
```

### Проблема: Не работает автодеплой

```bash
# Проверьте что GitHub может подключиться
ssh -T git@github.com

# Проверьте что SSH ключ добавлен в GitHub
cat /root/.ssh/github_mywod.pub

# Проверьте логи GitHub Actions:
# https://github.com/andrewchernish1-ui/mywod/actions
```

---

## 🎉 Готово!

Ваше приложение MyWOD Tracker доступно по адресу:
**https://andrewchernish.ru/mywod**

Любые изменения, которые вы делаете локально и пушите в GitHub, автоматически деплоятся на VPS! 🚀
