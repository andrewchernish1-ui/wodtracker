# PWA Icons Generation Instructions

## Требуемые размеры иконок:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png (для Apple Touch Icon)
- icon-192x192.png (стандарт PWA)
- icon-384x384.png
- icon-512x512.png (стандарт PWA)

## Как создать иконки:

### Вариант 1: Онлайн генераторы
1. Используйте сервисы:
   - https://realfavicongenerator.net/
   - https://www.pwabuilder.com/imageGenerator
   - https://favicon.io/

2. Загрузите базовую иконку icon.svg из этой папки
3. Выберите все необходимые размеры
4. Скачайте и поместите в эту папку

### Вариант 2: ImageMagick (командная строка)
```bash
# Установите ImageMagick
# Windows: choco install imagemagick
# macOS: brew install imagemagick
# Linux: apt-get install imagemagick

# Конвертируйте SVG в PNG разных размеров
magick convert icon.svg -resize 72x72 icon-72x72.png
magick convert icon.svg -resize 96x96 icon-96x96.png
magick convert icon.svg -resize 128x128 icon-128x128.png
magick convert icon.svg -resize 144x144 icon-144x144.png
magick convert icon.svg -resize 152x152 icon-152x152.png
magick convert icon.svg -resize 192x192 icon-192x192.png
magick convert icon.svg -resize 384x384 icon-384x384.png
magick convert icon.svg -resize 512x512 icon-512x512.png
```

### Вариант 3: Photoshop/GIMP/Figma
1. Откройте icon.svg в редакторе
2. Экспортируйте каждый размер отдельно
3. Сохраните как PNG с соответствующими именами

## Дизайн иконки

Текущая иконка представляет штангу (barbell) с текстом "WOD" - символ CrossFit тренировок.

**Цвета:**
- Фон: #2563eb (синий - соответствует theme_color приложения)
- Иконка и текст: #ffffff (белый)

**Рекомендации:**
- Используйте простой, узнаваемый дизайн
- Убедитесь, что иконка хорошо смотрится на разных фонах
- Проверьте читаемость на маленьких размерах (72x72)
