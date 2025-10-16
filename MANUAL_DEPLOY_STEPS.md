# Ручной деплой - Копировать и вставить команды

## На ЛОКАЛЬНОЙ машине (PowerShell):

### 1. Создайте ZIP архив

```powershell
$source = "D:\ВЕБ-сервис (лидерборд)\mywodt"
$destination = "$env:TEMP\mywod.zip"

# Создаем ZIP исключая ненужные папки
Compress-Archive -Path "$source\*" -DestinationPath $destination -Force -ExcludeVerbose @("node_modules", ".next", ".git", "logs")

Write-Host "Архив создан: $destination"
```

### 2. Загрузите на VPS

```powershell
scp "$env:TEMP\mywod.zip" root@95.215.8.138:/tmp/
```

**Пароль:** `sq8Iff0x3eXYL5`

---

## На VPS (подключитесь через SSH):

```powershell
ssh root@95.215.8.138
```

**Пароль:** `sq8Iff0x3eXYL5`

### Затем на VPS выполните:

```bash
# Установите unzip если нет
apt-get install -y unzip

# Распакуйте проект
cd /var/www
rm -rf mywod
mkdir -p mywod
cd mywod
unzip -q /tmp/mywod.zip
rm /tmp/mywod.zip

# Проверьте что файлы на месте
ls -la

# Установите зависимости
npm install

# Создайте .env
NEXT_SECRET=$(openssl rand -base64 32)
cat << ENVFILE > .env
DATABASE_URL="postgresql://mywod_user:MeW0d_Secur3_P@ssw0rd_2024@localhost:5432/mywod_tracker?schema=public"
NEXTAUTH_SECRET="$NEXT_SECRET"
NEXTAUTH_URL="https://andrewchernish.ru/mywod"
NODE_ENV="production"
ENVFILE

# Prisma
npx prisma generate
npx prisma migrate deploy

# Соберите проект
npm run build

# Запустите через PM2
pm2 start ecosystem.config.js
pm2 startup
pm2 save

# Проверьте статус
pm2 status
```

### Настройте Nginx:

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

### Настройте SSL:

```bash
certbot --nginx -d andrewchernish.ru -d www.andrewchernish.ru --non-interactive --agree-tos --email andrew@andrewchernish.ru --redirect
```

---

## ✅ Готово!

Откройте: **https://andrewchernish.ru/mywod**

---

## 📊 Проверка статуса:

```bash
pm2 status
pm2 logs mywod-tracker
```
