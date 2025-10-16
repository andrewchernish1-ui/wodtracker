# Установка Git на Windows

## Вариант 1: Установка Git (рекомендуется)

1. **Скачайте Git для Windows:**
   https://git-scm.com/download/win

2. **Запустите установщик** и следуйте инструкциям (везде Next)

3. **После установки перезапустите PowerShell/VSCode**

4. **Проверьте установку:**
   ```powershell
   git --version
   ```

---

## Вариант 2: Установка через winget (быстрее)

Откройте PowerShell от администратора и выполните:

```powershell
winget install --id Git.Git -e --source winget
```

Перезапустите терминал после установки.

---

## После установки Git:

Настройте Git:

```powershell
git config --global user.name "Andrew Chernish"
git config --global user.email "andrew@andrewchernish.ru"
```

Затем выполните push:

```powershell
cd "D:\ВЕБ-сервис (лидерборд)\mywodt"
git init
git add .
git commit -m "Initial commit - MyWOD Tracker"
git remote add origin https://github.com/andrewchernish1-ui/mywod.git
git push -u origin main
```

---

## Вариант 3: Использовать GitHub Desktop (GUI)

Если предпочитаете графический интерфейс:

1. Скачайте: https://desktop.github.com/
2. Установите и войдите в GitHub
3. File → Add Local Repository → выберите `D:\ВЕБ-сервис (лидерборд)\mywodt`
4. Publish repository

---

## Альтернатива: Я могу создать ZIP архив

Если не хотите устанавливать Git прямо сейчас, я могу создать команды для ручной загрузки файлов на VPS через SCP.

Дайте знать какой вариант предпочитаете! 🚀
