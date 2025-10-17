# 🚀 ФИНАЛЬНАЯ ИНСТРУКЦИЯ ПО ДЕПЛОЮ

## Все готово к деплою!

Архив проекта создан: `D:\mywod-deploy.zip`

---

## ВАРИАНТ 1: Быстрый деплой через командную строку

Выполните эти команды в PowerShell **с правами администратора**:

```powershell
# 1. Загрузка файлов на VPS (потребуется ввод пароля: sq8Iff0x3eXYL5)
cd "D:\ВЕБ-сервис (лидерборд)"
scp mywod-deploy.zip vps-install.sh vps-configure-nginx.sh vps-start-app.sh root@95.215.8.138:/tmp/

# 2. Подключение к VPS
ssh root@95.215.8.138
# Пароль: sq8Iff0x3eXYL5
```

После подключения к VPS выполните:

```bash
# 3. Переименование архива
mv /tmp/mywod-deploy.zip /tmp/mywod.zip

# 4. Установка прав на скрипты
chmod +x /tmp/*.sh

# 5. Установка проекта (займет 5-10 минут)
/tmp/vps-install.sh

# 6. Настройка Nginx и SSL
/tmp/vps-configure-nginx.sh

# 7. Запуск приложения
/tmp/vps-start-app.sh

# 8. Проверка статуса
pm2 status
pm2 logs mywod-tracker --lines 20
```

**Готово!** Откройте https://wodtracker.ru

---

## ВАРИАНТ 2: Через WinSCP (если не работает SCP)

### Шаг 1: Установите WinSCP
- Скачайте: https://winscp.net/
- Установите с настройками по умолчанию

### Шаг 2: Подключитесь к VPS
- Откройте WinSCP
- **File protocol:** SCP
- **Host name:** 95.215.8.138
- **Port:** 22
- **User name:** root
- **Password:** sq8Iff0x3eXYL5
- Нажмите "Login"

### Шаг 3: Загрузите файлы
В левой панели (локальный компьютер):
- Откройте `D:\ВЕБ-сервис (лидерборд)`

В правой панели (VPS):
- Перейдите в `/tmp`

Перетащите эти файлы из левой панели в правую:
1. `mywod-deploy.zip`
2. `vps-install.sh`
3. `vps-configure-nginx.sh`
4. `vps-start-app.sh`

### Шаг 4: Откройте терминал в WinSCP
- В WinSCP нажмите `Ctrl+T` или меню Commands → Open Terminal
- Выполните команды из Варианта 1 (начиная с шага 3)

---

## ВАРИАНТ 3: Через PuTTY + WinSCP

### Загрузка через WinSCP:
1. Подключитесь к VPS (см. Вариант 2, Шаг 2)
2. Загрузите 4 файла в `/tmp`

### Установка через PuTTY:
1. Откройте PuTTY
2. **Host Name:** 95.215.8.138
3. **Port:** 22
4. Нажмите "Open"
5. **Login as:** root
6. **Password:** sq8Iff0x3eXYL5
7. Выполните команды установки (Вариант 1, шаги 3-8)

---

## Проверка после деплоя

### 1. Проверьте статус приложения
```bash
pm2 status
```

Должно быть:
```
┌─────────────────┬────┬─────────┬──────┬───────┐
│ App name        │ id │ status  │ cpu  │ memory│
├─────────────────┼────┼─────────┼──────┼───────┤
│ mywod-tracker   │ 0  │ online  │ 0%   │ 50MB  │
└─────────────────┴────┴─────────┴──────┴───────┘
```

### 2. Проверьте логи
```bash
pm2 logs mywod-tracker --lines 50
```

Должны видеть:
```
▸ Ready on http://localhost:3000
```

### 3. Проверьте Nginx
```bash
systemctl status nginx
curl -I http://localhost:3000
```

### 4. Откройте в браузере
https://wodtracker.ru

---

## Устранение проблем

### Проблема: "502 Bad Gateway"
**Причина:** Приложение не запущено

**Решение:**
```bash
cd /var/www/wodtracker
pm2 restart mywod-tracker
pm2 logs
```

### Проблема: "Database connection error"
**Причина:** БД не настроена или неправильные credentials

**Решение:**
```bash
# Проверьте PostgreSQL
systemctl status postgresql

# Проверьте подключение к БД
psql -U mywod_user -d mywod_tracker -h localhost
# Пароль: MeW0d_Secur3_P@ssw0rd_2024

# Если ошибка, пересоздайте БД
cd /var/www/wodtracker
npx prisma db push --force-reset
```

### Проблема: SSL сертификат не работает
**Причина:** Certbot не смог получить сертификат

**Решение:**
```bash
# Удалите старые сертификаты
certbot delete --cert-name wodtracker.ru

# Получите новый сертификат
certbot --nginx -d wodtracker.ru -d www.wodtracker.ru
```

### Проблема: Сайт показывает лэндинг от andrewchernish.ru
**Причина:** Неправильная конфигурация Nginx

**Решение:**
```bash
# Проверьте конфигурацию wodtracker.ru
cat /etc/nginx/sites-enabled/wodtracker.ru

# Проверьте что server_name правильный
grep "server_name" /etc/nginx/sites-enabled/*

# Перезагрузите Nginx
systemctl reload nginx
```

---

## Обновление приложения в будущем

Когда нужно обновить приложение:

```bash
# На локальном компьютере создайте новый архив
cd "D:\ВЕБ-сервис (лидерборд)"
powershell -ExecutionPolicy Bypass -File quick-archive.ps1

# Загрузите на VPS
scp D:\mywod-deploy.zip root@95.215.8.138:/tmp/mywod.zip

# На VPS
ssh root@95.215.8.138

# Остановите приложение
pm2 stop mywod-tracker

# Обновите файлы
cd /var/www/wodtracker
rm -rf app prisma public middleware.ts next.config.ts package.json
unzip -o /tmp/mywod.zip

# Обновите зависимости и БД
npm install
npx prisma generate
npx prisma db push

# Пересоберите
npm run build

# Запустите
pm2 restart mywod-tracker

# Проверьте
pm2 logs
```

---

## Полезные команды

### Управление PM2
```bash
pm2 status                    # Статус всех процессов
pm2 logs mywod-tracker        # Просмотр логов
pm2 restart mywod-tracker     # Перезапуск
pm2 stop mywod-tracker        # Остановка
pm2 delete mywod-tracker      # Удаление процесса
pm2 monit                     # Мониторинг в реальном времени
```

### Управление Nginx
```bash
systemctl status nginx        # Статус
systemctl restart nginx       # Перезапуск
systemctl reload nginx        # Перезагрузка конфигурации
nginx -t                      # Проверка конфигурации
```

### Управление PostgreSQL
```bash
systemctl status postgresql   # Статус
psql -U mywod_user -d mywod_tracker -h localhost  # Подключение
```

### Просмотр портов
```bash
netstat -tuln | grep -E '(80|443|3000|5432)'
```

---

## Контакты и поддержка

После успешного деплоя ваш сервис будет доступен по адресу:

**🌐 https://wodtracker.ru**

Для входа в админ-панель используйте учетные данные, которые были настроены при инициализации базы данных (см. prisma/seed.ts).

---

**Удачного деплоя! 🚀**
