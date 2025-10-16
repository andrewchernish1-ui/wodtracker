# 🚀 Быстрый деплой на VPS (5 минут)

## Шаг 1: Подключитесь к VPS

Откройте PowerShell и выполните:

```powershell
ssh root@95.215.8.138
```

Пароль: `sq8Iff0x3eXYL5`

---

## Шаг 2: Скопируйте и выполните скрипт установки

После подключения к VPS выполните:

```bash
curl -sL https://raw.githubusercontent.com/andrewchernish1-ui/mywod/main/install-vps.sh | bash
```

**ИЛИ** скопируйте содержимое файла `install-vps.sh` и вставьте в терминал VPS.

Скрипт автоматически:
- Обновит систему
- Установит Node.js, PostgreSQL, Nginx, PM2
- Создаст базу данных
- Настроит firewall
- Сгенерирует SSH ключ для GitHub

⏱ Это займет **5-7 минут**.

---

## Шаг 3: Добавьте SSH ключ в GitHub

После завершения скрипт выведет SSH ключ. Скопируйте его и:

1. Откройте: https://github.com/andrewchernish1-ui/mywod/settings/keys
2. Нажмите **"Add deploy key"**
3. **Title:** `VPS Deploy Key`
4. **Key:** вставьте скопированный ключ
5. ✅ **Отметьте "Allow write access"** (важно!)
6. Нажмите **"Add key"**

---

## Шаг 4: Клонируйте и запустите проект

Выполните на VPS эти команды (они будут показаны в конце скрипта):

```bash
cd /var/www
git clone git@github.com:andrewchernish1-ui/mywod.git
cd mywod
npm install

# Создайте .env файл
NEXT_SECRET=$(openssl rand -base64 32)
cat << ENVFILE > .env
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="$NEXT_SECRET"
NEXTAUTH_URL="https://andrewchernish.ru/mywod"
NODE_ENV="production"
ENVFILE

npx prisma generate
npx prisma migrate deploy
npm run build
pm2 start ecosystem.config.js
pm2 startup
pm2 save
```

---

## Шаг 5: Настройте Nginx

```bash
cat << 'NGINXCONF' > /etc/nginx/sites-available/mywod
server {
    listen 80;
    server_name andrewchernish.ru www.andrewchernish.ru;

    location /mywod {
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
        proxy_cache_bypass $http_upgrade;
    }

    location /mywod/_next/ {
        proxy_pass http://localhost:3000/_next/;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }

    location /mywod/api/ {
        rewrite ^/mywod/api/(.*) /api/$1 break;
        proxy_pass http://localhost:3000;
    }

    client_max_body_size 10M;
}
NGINXCONF

ln -sf /etc/nginx/sites-available/mywod /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx
```

---

## Шаг 6: Настройте SSL

```bash
certbot --nginx -d andrewchernish.ru -d www.andrewchernish.ru --non-interactive --agree-tos --email andrew@andrewchernish.ru --redirect
```

---

## ✅ Готово!

Откройте в браузере: **https://andrewchernish.ru/mywod**

---

## 🔄 Настройка автодеплоя

### 1. Добавьте GitHub Secrets

Откройте: https://github.com/andrewchernish1-ui/mywod/settings/secrets/actions

Добавьте эти secrets:
- **VPS_HOST**: `95.215.8.138`
- **VPS_USER**: `root`
- **VPS_PASSWORD**: `sq8Iff0x3eXYL5`
- **VPS_PORT**: `22`

### 2. Push проекта в GitHub

На локальной машине:

```bash
cd "D:\ВЕБ-сервис (лидерборд)\mywodt"
git init
git add .
git commit -m "Initial commit - MyWOD Tracker"
git remote add origin https://github.com/andrewchernish1-ui/mywod.git
git push -u origin main
```

**Теперь при каждом `git push` проект автоматически обновится на VPS!** 🎉

---

## 📊 Полезные команды

```bash
# Проверка статуса
pm2 status

# Просмотр логов
pm2 logs mywod-tracker

# Перезапуск
pm2 restart mywod-tracker

# Ручное обновление
cd /var/www/mywod
git pull
npm install
npm run build
pm2 restart mywod-tracker
```
