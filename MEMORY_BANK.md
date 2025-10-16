# MEMORY BANK - MyWOD Tracker Project

> **Последнее обновление:** 16.10.2025  
> **Текущая фаза:** Фаза 4 ЗАВЕРШЕНА! Готов к production деплою 🚀  
> **Статус:** Production-ready, PWA включено, документация готова

---

## 📋 ОГЛАВЛЕНИЕ

1. [Обзор проекта](#обзор-проекта)
2. [Технический стек](#технический-стек)
3. [Архитектура базы данных](#архитектура-базы-данных)
4. [Структура проекта](#структура-проекта)
5. [Реализованные фичи](#реализованные-фичи)
6. [API Endpoints](#api-endpoints)
7. [Аутентификация и авторизация](#аутентификация-и-авторизация)
8. [Компоненты](#компоненты)
9. [Тестовые данные](#тестовые-данные)
10. [Важные детали реализации](#важные-детали-реализации)
11. [Известные проблемы](#известные-проблемы)
12. [Следующие шаги](#следующие-шаги)

---

## 🎯 ОБЗОР ПРОЕКТА

**MyWOD Tracker** - платформа для трекинга кроссфит тренировок с лидербордом и системой мультитенантности.

### Ключевые концепции:
- **Multi-tenancy**: Каждый зал (Gym) изолирован, данные не пересекаются
- **Роли**: ADMIN, COACH, ATHLETE с разными уровнями доступа
- **Гибкость**: Динамические блоки тренировок, любые типы результатов
- **Mobile-First**: Дизайн оптимизирован для смартфонов

### Философия продукта (из ТЗ):
1. **Гибкость для тренера** - конструктор тренировок без ограничений
2. **Мотивация для атлета** - лидерборды, PR tracking, геймификация
3. **Масштабируемость** - поддержка множества залов

---

## 🛠 ТЕХНИЧЕСКИЙ СТЕК

```
Frontend:
- Next.js 15 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- next-auth 4.24 (NextAuth.js)
- @dnd-kit/core 6.x (Drag-and-Drop)

Backend:
- Next.js API Routes
- Prisma ORM 6.17
- PostgreSQL (через Prisma Postgres для dev)

Dev Tools:
- ESLint
- Turbopack (для dev/build)
- tsx (для TypeScript скриптов)
```

---

## 🗄 АРХИТЕКТУРА БАЗЫ ДАННЫХ

### Схема (prisma/schema.prisma)

#### Enums
```prisma
enum Role { ADMIN, COACH, ATHLETE }
enum ScalingType { RX, SCALED }
enum BlockType { FOR_TIME, AMRAP, EMOM, WEIGHTLIFTING, CUSTOM }
```

#### Модели

**Gym** (Залы/Команды)
- id: String (cuid)
- name: String
- users: User[]
- workouts: Workout[]
- Индекс: name

**User** (Пользователи)
- id: String (cuid)
- email: String (unique)
- name: String?
- password: String (bcrypt hashed)
- role: Role (default: ATHLETE)
- blocked: Boolean (default: false)
- gymId: String (ОБЯЗАТЕЛЬНО - каждый юзер привязан к залу)
- gym: Gym
- results: Result[]
- personalRecords: PersonalRecord[]
- Индексы: email, gymId, role
- Каскадное удаление: при удалении Gym удаляются все User

**Exercise** (Библиотека упражнений)
- id: String (cuid)
- name: String (unique)
- videoUrl: String?
- blockContents: BlockContent[]
- personalRecords: PersonalRecord[]
- Индекс: name

**Workout** (Тренировки)
- id: String (cuid)
- date: DateTime (Date type)
- gymId: String
- gym: Gym
- blocks: WorkoutBlock[]
- Уникальность: gymId + date (одна тренировка на зал в день)
- Индексы: gymId, date

**WorkoutBlock** (Блоки тренировки - ЯДРО ГИБКОСТИ)
- id: String (cuid)
- title: String (любое название от тренера)
- type: BlockType
- order: Int (для drag-and-drop)
- workoutId: String
- workout: Workout
- contents: BlockContent[]
- results: Result[]
- Индексы: workoutId, order

**BlockContent** (Содержимое блока)
- id: String (cuid)
- description: String (Text)
- recommendedWeightRx: String?
- recommendedWeightScaled: String?
- blockId: String
- block: WorkoutBlock
- exerciseId: String
- exercise: Exercise
- Индексы: blockId, exerciseId

**Result** (Результаты атлетов)
- id: String (cuid)
- value: Json (ГИБКИЙ ФОРМАТ: {time: "10:30"}, {totalReps: 157}, etc.)
- notes: String? (Text) - личные заметки атлета
- scalingType: ScalingType (default: RX)
- userId: String
- user: User
- blockId: String
- block: WorkoutBlock
- Уникальность: userId + blockId (один результат на блок)
- Индексы: userId, blockId, scalingType

**PersonalRecord** (Личные рекорды)
- id: String (cuid)
- weight: Float
- date: DateTime (Date)
- userId: String
- user: User
- exerciseId: String
- exercise: Exercise
- Уникальность: userId + exerciseId
- Индексы: userId, exerciseId

---

## 📁 СТРУКТУРА ПРОЕКТА

```
mywodt/
├── app/
│   ├── admin/
│   │   └── page.tsx                    # Админ-панель (✅ DONE)
│   ├── api/
│   │   ├── admin/
│   │   │   └── users/
│   │   │       ├── route.ts            # GET список пользователей
│   │   │       └── [id]/
│   │   │           └── route.ts        # PATCH/DELETE пользователя
│   │   ├── auth/
│   │   │   ├── [...nextauth]/
│   │   │   │   └── route.ts            # NextAuth handler
│   │   │   └── signup/
│   │   │       └── route.ts            # POST регистрация
│   │   ├── coach/
│   │   │   └── workouts/
│   │   │       ├── route.ts            # GET/POST тренировки (✅ DONE Phase 2)
│   │   │       └── [id]/
│   │   │           └── route.ts        # GET/PATCH/DELETE тренировка (✅ DONE Phase 2)
│   │   ├── exercises/
│   │   │   ├── route.ts                # GET/POST упражнения
│   │   │   └── [id]/
│   │   │       └── route.ts            # PATCH/DELETE упражнение
│   │   ├── gyms/
│   │   │   ├── route.ts                # GET/POST залы
│   │   │   └── [id]/
│   │   │       └── route.ts            # PATCH/DELETE зал
│   │   ├── personal-records/
│   │   │   └── route.ts                # GET личные рекорды (✅ DONE Phase 3)
│   │   ├── results/
│   │   │   └── route.ts                # GET/POST результаты (✅ DONE Phase 3)
│   │   └── workouts/
│   │       └── today/
│   │           └── route.ts            # GET тренировка на сегодня (✅ DONE Phase 3)
│   ├── auth/
│   │   ├── signin/
│   │   │   └── page.tsx                # Страница входа
│   │   └── signup/
│   │       └── page.tsx                # Страница регистрации
│   ├── coach/
│   │   ├── exercises/
│   │   │   └── page.tsx                # Управление упражнениями (✅ DONE)
│   │   └── workouts/
│   │       ├── page.tsx                # Список тренировок (✅ DONE Phase 2)
│   │       ├── new/
│   │       │   └── page.tsx            # Конструктор тренировок (✅ DONE Phase 2)
│   │       └── [id]/
│   │           └── page.tsx            # Редактирование тренировки (✅ DONE Phase 2)
│   ├── components/
│   │   ├── Leaderboard.tsx             # Лидерборд с фильтрами Rx/Scaled (✅ DONE Phase 3)
│   │   ├── Navbar.tsx                  # Навигация с ролями (✅ DONE + Progress link)
│   │   ├── PersonalRecordsList.tsx     # Список личных рекордов (✅ DONE Phase 3)
│   │   ├── ProtectedLayout.tsx         # Layout для защищенных страниц
│   │   ├── ResultInput.tsx             # Динамический ввод результатов (✅ DONE Phase 3)
│   │   ├── SessionProvider.tsx         # NextAuth provider
│   │   ├── TodayWorkout.tsx            # Тренировка дня (✅ DONE Phase 3)
│   │   ├── WorkoutBlockCard.tsx        # Карточка блока с результатами (✅ DONE Phase 3)
│   │   └── WorkoutBlockComponent.tsx   # Блок тренировки с DnD (✅ DONE Phase 2)
│   ├── dashboard/
│   │   ├── page.tsx                    # Dashboard атлета (✅ DONE Phase 3)
│   │   └── progress/
│   │       └── page.tsx                # Страница прогресса и PR (✅ DONE Phase 3)
│   ├── lib/
│   │   ├── auth.ts                     # NextAuth конфигурация
│   │   ├── auth-utils.ts               # requireAdmin(), requireCoachOrAdmin()
│   │   └── prisma.ts                   # Prisma client singleton
│   ├── types/
│   │   └── next-auth.d.ts              # TypeScript типы для NextAuth
│   ├── favicon.ico
│   ├── globals.css                     # Tailwind imports
│   ├── layout.tsx                      # Root layout с SessionProvider
│   └── page.tsx                        # Landing page
├── prisma/
│   ├── schema.prisma                   # База данных схема
│   └── seed.ts                         # Seed скрипт (ПРОБЛЕМА: зависает)
├── middleware.ts                       # Route protection по ролям
├── .env                                # DATABASE_URL, NEXTAUTH_SECRET
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── README.md                           # Документация
└── MEMORY_BANK.md                      # Этот файл
```

---

## ✅ РЕАЛИЗОВАННЫЕ ФИЧИ

### ФАЗА 0: Архитектурный фундамент (ЗАВЕРШЕНО)
- [x] Инициализация Next.js проекта с TypeScript
- [x] Установка и настройка Tailwind CSS
- [x] Настройка Prisma ORM
- [x] Создание полной схемы базы данных (8 моделей)
- [x] NextAuth.js с Credentials provider
- [x] Middleware для защиты маршрутов
- [x] Базовые страницы: landing, signin, signup, dashboard
- [x] Генерация Prisma Client
- [x] Seed скрипт для тестовых данных

### ФАЗА 1: Core System & MVP для администраторов (ЗАВЕРШЕНО)

#### 1. Admin Panel (`/admin`)
**Вкладка Users:**
- [x] Список всех пользователей с информацией о зале
- [x] Фильтрация по залам (dropdown)
- [x] Изменение роли через select (ADMIN/COACH/ATHLETE)
- [x] Блокировка/разблокировка пользователей (кнопка Block/Unblock)
- [x] Отображение количества результатов (статистика)
- [x] Статус пользователя (Active/Blocked badge)

**Вкладка Gyms:**
- [x] Просмотр всех залов в виде карточек
- [x] Создание нового зала (модальное окно)
- [x] Редактирование зала (модальное окно)
- [x] Удаление зала с предупреждением о каскадном удалении
- [x] Grid layout (3 колонки на больших экранах)

#### 2. Exercise Library (`/coach/exercises`)
- [x] Таблица всех упражнений
- [x] Поиск по названию упражнения
- [x] Создание упражнения (модальное окно)
- [x] Редактирование упражнения (модальное окно)
- [x] Удаление упражнения с подтверждением
- [x] Поле для video URL
- [x] Валидация уникальности названий
- [x] Empty state для пустой таблицы
- [x] Responsive дизайн

#### 3. Navigation System
- [x] Navbar компонент с синей темой
- [x] Роль-зависимые пункты меню:
  - Dashboard (все)
  - Exercises (COACH + ADMIN)
  - Admin Panel (только ADMIN)
- [x] Отображение имени и роли пользователя
- [x] Кнопка Sign Out с редиректом на главную
- [x] Active state для текущей страницы
- [x] ProtectedLayout обертка для защищенных страниц

#### 4. API Infrastructure
- [x] `GET /api/admin/users` - список пользователей с фильтрацией
- [x] `PATCH /api/admin/users/[id]` - обновление роли и blocked статуса
- [x] `DELETE /api/admin/users/[id]` - удаление пользователя
- [x] `GET /api/gyms` - список залов (публичный для регистрации)
- [x] `POST /api/gyms` - создание зала (только ADMIN)
- [x] `PATCH /api/gyms/[id]` - обновление зала (только ADMIN)
- [x] `DELETE /api/gyms/[id]` - удаление зала (только ADMIN)
- [x] `GET /api/exercises` - список упражнений (публичный)
- [x] `POST /api/exercises` - создание упражнения (COACH + ADMIN)
- [x] `PATCH /api/exercises/[id]` - обновление упражнения (COACH + ADMIN)
- [x] `DELETE /api/exercises/[id]` - удаление упражнения (COACH + ADMIN)
- [x] `POST /api/auth/signup` - регистрация с привязкой к залу

### ФАЗА 2: Workout Builder - Конструктор тренировок (ЗАВЕРШЕНО) 🎉

#### 1. Workout Management Pages
**Список тренировок (`/coach/workouts`):**
- [x] Отображение всех тренировок зала
- [x] Навигация по месяцам (Previous/Next)
- [x] Фильтрация тренировок по выбранному месяцу
- [x] Карточки тренировок с информацией о блоках
- [x] Количество результатов для каждого блока
- [x] Кнопки Edit и Delete для каждой тренировки
- [x] Секция "All Workouts" с grid view
- [x] Empty state для пустого месяца

**Конструктор тренировок (`/coach/workouts/new`):**
- [x] Выбор даты тренировки (date picker)
- [x] Кнопка "Add Block" для добавления блоков
- [x] **Drag-and-Drop** для изменения порядка блоков (@dnd-kit)
- [x] Динамическое добавление неограниченного количества блоков
- [x] Валидация: минимум 1 блок, все блоки должны иметь title и упражнения
- [x] Empty state с призывом добавить первый блок
- [x] Кнопки Save и Cancel

**Редактирование тренировки (`/coach/workouts/[id]`):**
- [x] Загрузка существующей тренировки
- [x] Все функции конструктора (DnD, добавление/удаление блоков)
- [x] Изменение даты тренировки
- [x] Каскадное удаление старых блоков при сохранении
- [x] Loading state при загрузке данных

#### 2. WorkoutBlock Component
**Основные функции:**
- [x] Drag handle (иконка с полосками) для перетаскивания
- [x] Поле ввода title блока
- [x] Dropdown для выбора типа блока (FOR_TIME, AMRAP, EMOM, WEIGHTLIFTING, CUSTOM)
- [x] Список добавленных упражнений
- [x] Кнопка "Add Exercise" с модальным окном
- [x] Кнопка "Delete Block"

**Модальное окно добавления упражнения:**
- [x] Поиск по названию упражнения (live search)
- [x] Список упражнений с highlight выбранного
- [x] Поле description (для reps, rounds, схемы)
- [x] Поля для Rx и Scaled весов
- [x] Валидация: нужно выбрать упражнение
- [x] Кнопки "Add to Block" и "Cancel"

**Карточки упражнений в блоке:**
- [x] Название упражнения
- [x] Description
- [x] Отображение Rx/Scaled весов
- [x] Кнопка удаления упражнения из блока

#### 3. API для Workouts
- [x] `GET /api/coach/workouts` - список всех тренировок зала с блоками
- [x] `POST /api/coach/workouts` - создание тренировки с вложенными блоками
- [x] `GET /api/coach/workouts/[id]` - получение конкретной тренировки
- [x] `PATCH /api/coach/workouts/[id]` - обновление тренировки
- [x] `DELETE /api/coach/workouts/[id]` - удаление тренировки
- [x] Валидация уникальности: одна тренировка на дату на зал
- [x] Multi-tenancy: фильтрация по gymId из сессии
- [x] Nested create/update для блоков и contents

#### 4. Drag-and-Drop Infrastructure
- [x] Установка @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities
- [x] DndContext с sensors (Pointer, Keyboard)
- [x] SortableContext с vertical strategy
- [x] useSortable hook в WorkoutBlockComponent
- [x] arrayMove для изменения порядка блоков
- [x] Visual feedback при dragging (opacity 0.5)
- [x] Сохранение order при создании/обновлении

#### 5. Navigation Update
- [x] Добавлен пункт "Workouts" в Navbar для COACH/ADMIN

### ФАЗА 3: Athlete Experience - Пользовательский опыт (ЗАВЕРШЕНО) 🎉

#### 1. Dashboard атлета (`/dashboard`)
- [x] Компонент TodayWorkout для отображения тренировки дня
- [x] Загрузка тренировки через API `/api/workouts/today`
- [x] Отображение всех блоков в правильном порядке
- [x] Loading state во время загрузки
- [x] Empty state если тренировки нет
- [x] Отображение даты тренировки
- [x] Mobile-first дизайн

#### 2. WorkoutBlockCard компонент
- [x] Отображение названия и типа блока
- [x] Список упражнений с описанием
- [x] Рекомендации Rx/Scaled веса
- [x] Кнопка "Записать результат"
- [x] Индикатор "Результат записан" для завершенных блоков
- [x] Отображение сохраненного результата
- [x] Интеграция с ResultInput и Leaderboard

#### 3. ResultInput - Динамический ввод результатов
**Поддерживаемые типы блоков:**
- [x] FOR_TIME: поля для минут и секунд
- [x] AMRAP: поля для раундов и повторений
- [x] EMOM: поле для общего количества повторений
- [x] WEIGHTLIFTING: поле для веса (кг)
- [x] CUSTOM: текстовое поле для произвольного результата

**Функции:**
- [x] Переключатель Rx/Scaled
- [x] Поле для личных заметок (необязательно)
- [x] Валидация введенных данных
- [x] Обработка ошибок с отображением
- [x] Уведомление "🎉 Новый личный рекорд!" при установке PR
- [x] Кнопки "Сохранить" и "Отмена"
- [x] Loading state при сохранении

#### 4. Leaderboard компонент
**Основные функции:**
- [x] Загрузка результатов всех атлетов зала для блока
- [x] Автоматическая сортировка по типу блока:
  - FOR_TIME: по возрастанию (меньше = лучше)
  - AMRAP/EMOM/WEIGHTLIFTING: по убыванию (больше = лучше)
- [x] Фильтры: ALL / Rx / SCALED
- [x] Отображение места (🥇🥈🥉 для топ-3)
- [x] Highlight текущего пользователя (синий фон + метка "Вы")
- [x] Responsive дизайн:
  - Desktop: таблица с колонками
  - Mobile: карточки

**Отображаемые данные:**
- [x] Место в рейтинге
- [x] Имя атлета
- [x] Результат (форматирован под тип блока)
- [x] Тип выполнения (Rx/Scaled badge)
- [x] Заметки атлета

#### 5. API для Results
- [x] `POST /api/results` - создание результата
  - Валидация blockId и value
  - Проверка принадлежности блока к залу пользователя
  - Проверка уникальности (один результат на блок на пользователя)
  - **Автоматическое отслеживание Personal Records для WEIGHTLIFTING**
  - Возврат флага `isNewPR` при установке рекорда
- [x] `GET /api/results?blockId={id}` - получение результатов для блока
  - Фильтрация по залу
  - Включение данных пользователя

#### 6. Personal Records система
- [x] Автоматическое определение PR при сохранении Weightlifting результата
- [x] Сравнение с предыдущим рекордом
- [x] Upsert в таблицу PersonalRecord
- [x] Уведомление пользователя о новом рекорде
- [x] API endpoint `GET /api/personal-records` для получения всех PR пользователя

#### 7. Progress страница (`/dashboard/progress`)
- [x] PersonalRecordsList компонент
- [x] Отображение всех личных рекордов пользователя
- [x] Карточки с названием упражнения, весом и датой установки
- [x] Сортировка по дате (новые первые)
- [x] Ссылки на видео с техникой упражнения
- [x] Empty state для пользователей без рекордов
- [x] Loading и error states

#### 8. Navigation Update
- [x] Добавлен пункт "Progress" в Navbar для ВСЕХ пользователей

### ФАЗА 4: PWA & Production Deployment (ЗАВЕРШЕНО) 🚀

#### 1. PWA Infrastructure
**Manifest.json:**
- [x] Создан полный PWA манифест с метаданными приложения
- [x] Настроены иконки всех размеров (72x72 до 512x512)
- [x] Указаны screenshots для App Store listing
- [x] Настройки display: standalone, orientation, theme_color
- [x] Categories: health, fitness, sports

**Service Worker (sw.js):**
- [x] Стратегия кэширования: Network-first для навигации
- [x] Cache-first для статических ресурсов (CSS, JS, изображения)
- [x] Offline fallback для API запросов
- [x] Автоматическое обновление кэша при новых версиях
- [x] Поддержка skip waiting для немедленного обновления

**Регистрация Service Worker:**
- [x] Компонент ServiceWorkerRegistration
- [x] Автоматическая регистрация в production
- [x] Проверка обновлений каждую минуту
- [x] Интеграция в root layout

#### 2. PWA Install Experience
- [x] Компонент PWAInstallPrompt
- [x] Перехват события beforeinstallprompt
- [x] Задержка показа промпта на 30 секунд (UX best practice)
- [x] localStorage для запоминания выбора пользователя
- [x] Анимация slide-up для промпта
- [x] Адаптивный дизайн (desktop и mobile)

#### 3. Metadata & SEO
- [x] Обновлен layout.tsx с полными PWA метаданными
- [x] Отдельный viewport export (Next.js 15 requirement)
- [x] Apple Web App метаданные (iOS support)
- [x] Theme color для browser UI
- [x] Icons для различных платформ (iOS, Android, Windows)
- [x] Format detection отключен для телефонов

#### 4. Icon System
- [x] Создана базовая SVG иконка (штанга + "WOD")
- [x] Цветовая схема: #2563eb (синий) фон, белая иконка
- [x] Инструкции по генерации PNG иконок всех размеров
- [x] README.md в /public/icons с детальными гайдами

#### 5. Deployment Documentation
**DEPLOYMENT.md:**
- [x] Полное руководство по production deployment
- [x] Инструкции для VPS (Ubuntu/Debian)
- [x] Инструкции для Vercel
- [x] Настройка PostgreSQL
- [x] Конфигурация Nginx
- [x] PM2 ecosystem файл
- [x] SSL сертификат с Let's Encrypt
- [x] Firewall настройка (UFW)
- [x] Backup стратегия
- [x] Мониторинг и troubleshooting

**.env.example:**
- [x] Шаблон для production environment variables
- [x] Подробные комментарии для каждой переменной
- [x] Варианты для development и production
- [x] Checklist для production deployment
- [x] Инструкции по генерации secrets

#### 6. Production Readiness
- [x] Все warnings исправлены (viewport export)
- [x] Build успешно проходит без ошибок
- [x] 21 маршрут/API endpoint готовы
- [x] Service Worker работает только в production
- [x] Кэширование настроено оптимально
- [x] Offline support для критических страниц

---

## 🔌 API ENDPOINTS

### Authentication
```typescript
POST /api/auth/signup
Body: { name, email, password, gymId }
Response: { message, userId }
```

### Admin - User Management
```typescript
GET /api/admin/users?gymId={optional}
Headers: Cookie (session)
Authorization: ADMIN only
Response: User[]

PATCH /api/admin/users/[id]
Headers: Cookie (session)
Authorization: ADMIN only
Body: { role?: "ADMIN"|"COACH"|"ATHLETE", blocked?: boolean }
Response: User

DELETE /api/admin/users/[id]
Headers: Cookie (session)
Authorization: ADMIN only
Response: { message }
```

### Gym Management
```typescript
GET /api/gyms
Public endpoint
Response: Gym[]

POST /api/gyms
Headers: Cookie (session)
Authorization: ADMIN only
Body: { name }
Response: Gym

PATCH /api/gyms/[id]
Headers: Cookie (session)
Authorization: ADMIN only
Body: { name }
Response: Gym

DELETE /api/gyms/[id]
Headers: Cookie (session)
Authorization: ADMIN only
Response: { message }
```

### Exercise Management
```typescript
GET /api/exercises
Public endpoint
Response: Exercise[]

POST /api/exercises
Headers: Cookie (session)
Authorization: COACH or ADMIN
Body: { name, videoUrl? }
Response: Exercise

PATCH /api/exercises/[id]
Headers: Cookie (session)
Authorization: COACH or ADMIN
Body: { name, videoUrl? }
Response: Exercise

DELETE /api/exercises/[id]
Headers: Cookie (session)
Authorization: COACH or ADMIN
Response: { message }
```

---

## 🔐 АУТЕНТИФИКАЦИЯ И АВТОРИЗАЦИЯ

### NextAuth Setup (app/lib/auth.ts)

**Provider:** Credentials (email + password)

**Процесс:**
1. Пользователь вводит email и password
2. Сервер ищет User в БД по email
3. Проверка: пользователь существует и не заблокирован
4. Проверка пароля через bcrypt.compare()
5. Создание JWT токена с данными: id, email, name, role, gymId
6. Сессия хранится в JWT (strategy: "jwt")

**Session Callbacks:**
```typescript
jwt callback: добавляет role и gymId в токен
session callback: добавляет id, role, gymId в session.user
```

**Custom Types (app/types/next-auth.d.ts):**
```typescript
Session.user расширен полями: id, role, gymId
User расширен полями: role, gymId
JWT расширен полями: role, gymId
```

### Middleware (middleware.ts)

**Защита маршрутов:**
- `/admin/*` - только ADMIN
- `/coach/*` - COACH или ADMIN
- `/dashboard/*` - любой авторизованный пользователь

**Логика:**
- Проверяет наличие токена
- Проверяет роль пользователя
- Редиректит на `/dashboard` при отсутствии прав

### Утилиты (app/lib/auth-utils.ts)

```typescript
requireAdmin(): проверка ADMIN роли в API routes
requireCoachOrAdmin(): проверка COACH или ADMIN в API routes
getSession(): получение текущей сессии
```

---

## 🧩 КОМПОНЕНТЫ

### Navbar.tsx (Client Component)
**Путь:** `app/components/Navbar.tsx`

**Функционал:**
- Использует useSession для доступа к данным пользователя
- Использует usePathname для active state
- Условный рендеринг пунктов меню по роли
- signOut() при клике на кнопку выхода

**Props:** Нет (использует хуки)

### ProtectedLayout.tsx (Server Component)
**Путь:** `app/components/ProtectedLayout.tsx`

**Функционал:**
- Обертка для страниц с навигацией
- Включает Navbar + children
- Используется на всех защищенных страницах

**Props:** { children: React.ReactNode }

### SessionProvider.tsx (Client Component)
**Путь:** `app/components/SessionProvider.tsx`

**Функционал:**
- Обертка над NextAuth SessionProvider
- Помечена "use client"
- Используется в root layout

**Props:** { children: React.ReactNode }

---

## 🧪 ТЕСТОВЫЕ ДАННЫЕ

### Seed Script (prisma/seed.ts)

**Создает:**

**Залы:**
- CrossFit Central
- Elite CrossFit

**Пользователи:**
- admin@test.com / password123 (ADMIN, CrossFit Central)
- coach@test.com / password123 (COACH, CrossFit Central)
- athlete@test.com / password123 (ATHLETE, CrossFit Central)

**Упражнения:**
- Back Squat
- Deadlift
- Pull-ups
- Push-ups
- Box Jumps
- Burpees
- Double Unders
- Thruster

**⚠️ ИЗВЕСТНАЯ ПРОБЛЕМА:** Seed скрипт зависает на bcrypt.hash(). Возможно проблема с async/await или версией bcrypt.

**Workaround:** Использовать Prisma Studio для ручного создания данных:
```bash
npm run db:studio
```

---

## 💡 ВАЖНЫЕ ДЕТАЛИ РЕАЛИЗАЦИИ

### 1. Next.js 15 Breaking Changes
**Проблема:** В Next.js 15 params стали Promise
**Решение:** Все dynamic routes используют `await params`
```typescript
// Старый код (не работает):
{ params }: { params: { id: string } }
const { id } = params

// Новый код (Next.js 15):
{ params }: { params: Promise<{ id: string }> }
const { id } = await params
```

### 2. Prisma Client Singleton
**Файл:** `app/lib/prisma.ts`
**Причина:** Избежать множественных подключений в dev режиме
**Логика:** Использует globalThis для сохранения инстанса

### 3. Multi-tenancy Isolation
**Реализация:**
- Каждый User ОБЯЗАТЕЛЬНО привязан к Gym (NOT NULL constraint)
- Session содержит gymId
- API endpoints фильтруют данные по gymId автоматически
- Middleware не дает доступ к данным других залов

### 4. Password Security
**Метод:** bcrypt с 10 раундами
**Хеширование:** При регистрации (signup API)
**Проверка:** При логине (NextAuth authorize)

### 5. Flexible Result Format
**Подход:** Поле value типа Json в Prisma
**Примеры форматов:**
```typescript
// For Time:
{ time: "10:30", minutes: 10, seconds: 30 }

// AMRAP:
{ rounds: 5, reps: 23, totalReps: 157 }

// Weightlifting:
{ weight: 100, unit: "kg" }
```

### 6. Error Handling
**API:**
- Try-catch обернуты все операции с БД
- Возвращают JSON с полем error
- HTTP коды: 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 500 (Internal Server Error)

**Frontend:**
- State для error messages
- Отображение в красных alert блоках
- Console.error для debugging

### 7. TypeScript Strict Mode
**Конфигурация:** tsconfig.json с strict: true
**Результат:** Все типы явные, нет any (кроме PrismaAdapter cast)

---

## ⚠️ ИЗВЕСТНЫЕ ПРОБЛЕМЫ

### 1. Seed Script Hangs
**Симптом:** `npm run db:seed` зависает на "Seeding database..."
**Причина:** Возможно проблема с bcrypt.hash() async или Prisma connection
**Временное решение:** Использовать Prisma Studio для ручного создания данных
**TODO:** Исследовать и пофиксить seed.ts

### 2. Prisma Warnings в Production Build
**Симптом:** Множественные `prisma:warn In production, we recommend using prisma generate --no-engine`
**Причина:** Prisma генерирует клиент с engine для dev
**Решение для продакшена:** Добавить в package.json build script:
```json
"build": "prisma generate --no-engine && next build"
```

### 3. Кириллица в Path
**Симптом:** Путь содержит кириллицу "D:\ВЕБ-сервис (лидерборд)"
**Потенциальная проблема:** Могут быть проблемы с некоторыми инструментами
**Рекомендация:** При деплое использовать ASCII path

### 4. No Logout from All Sessions
**Текущее:** Sign Out только текущая сессия (JWT в cookie)
**Ограничение:** Нельзя разлогинить пользователя на всех устройствах
**Для фикса:** Нужна база данных сессий или blacklist токенов

---

## 🚀 СЛЕДУЮЩИЕ ШАГИ

### ФАЗА 2: Workout Builder (Приоритет HIGH)

**Задачи:**
1. **Создать страницу `/coach/workouts`**
   - Список всех тренировок зала
   - Календарь для выбора даты
   - Кнопка "Create Workout"

2. **Создать страницу `/coach/workouts/new`**
   - Выбор даты
   - Кнопка "Add Block"
   - Карточки блоков с формами:
     - Поле для title
     - Dropdown для type
     - Textarea для description
     - Поиск и выбор упражнений из библиотеки
     - Поля для Rx/Scaled веса
   - Drag-and-Drop для изменения order
   - Кнопка "Save Workout"

3. **API для Workouts**
   - `GET /api/coach/workouts?gymId={gymId}`
   - `POST /api/coach/workouts`
   - `PATCH /api/coach/workouts/[id]`
   - `DELETE /api/coach/workouts/[id]`

4. **Библиотеки для DnD**
   - Рассмотреть: @dnd-kit/core, react-beautiful-dnd, или Sortable.js
   - Установить и настроить

5. **Тестирование**
   - Создание тренировки с несколькими блоками
   - Перетаскивание блоков
   - Редактирование существующей тренировки

### ФАЗА 3: Athlete Experience (✅ ЗАВЕРШЕНО!)

Все задачи выполнены! Dashboard атлета полностью функционален с динамическим вводом результатов, лидербордом и отслеживанием личных рекордов.

### ФАЗА 4: Launch & PWA (Приоритет HIGH - Следующая фаза)

**Задачи:**
1. **PWA Setup**
   - Создать manifest.json
   - Настроить Service Worker
   - Добавить иконки (192x192, 512x512)
   - Тестировать "Add to Home Screen"

2. **Offline Support**
   - Кэшировать тренировку дня
   - Queue для результатов (отправка при возврате онлайн)

3. **Деплой**
   - Настроить VPS
   - PostgreSQL в продакшене
   - Nginx reverse proxy
   - SSL сертификат
   - CI/CD pipeline

4. **Бета-тестирование**
   - Пригласить 10-20 пользователей
   - Собрать feedback
   - Исправить критические баги

---

## 📝 КОМАНДЫ ДЛЯ РАБОТЫ

```bash
# Development
npm run dev                 # Запуск dev сервера (http://localhost:3000)
npm run build               # Production build
npm run start               # Запуск production сервера

# Database
npm run db:push             # Применить схему к БД (без миграций)
npm run db:seed             # Загрузить тестовые данные (ПРОБЛЕМА: зависает)
npm run db:studio           # Открыть Prisma Studio (GUI для БД)
npx prisma generate         # Сгенерировать Prisma Client
npx prisma dev              # Запустить локальный Prisma Postgres

# Linting
npm run lint                # Запуск ESLint
```

---

## 🎨 ДИЗАЙН-СИСТЕМА

### Цвета
```css
Primary (Blue): bg-blue-600, hover:bg-blue-700
Secondary (Slate): bg-slate-700, hover:bg-slate-600
Success (Green): bg-green-100, text-green-700
Error (Red): bg-red-100, text-red-700, border-red-400
Warning (Yellow): (не используется пока)
Neutral: bg-slate-50, bg-slate-100, bg-white
```

### Компоненты Стайлинг
```
Кнопки: rounded-lg, px-6 py-3, font-semibold, transition
Инпуты: rounded-lg, px-4 py-2, border border-slate-300, focus:ring-2 focus:ring-blue-500
Карточки: bg-white rounded-lg shadow p-6
Модалки: fixed inset-0, bg-black bg-opacity-50, z-50
Таблицы: min-w-full divide-y divide-slate-200
Badges: px-2 py-1, text-xs font-semibold, rounded
```

### Breakpoints (Tailwind)
```
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
```

---

## 🔍 TROUBLESHOOTING

### Проблема: "Can't reach database server"
**Решение:** Запустить `npx prisma dev` для локальной БД

### Проблема: "Module not found: @prisma/client"
**Решение:** Запустить `npx prisma generate`

### Проблема: Seed зависает
**Решение:** 
1. Остановить process (Ctrl+C)
2. Использовать `npm run db:studio`
3. Создать данные вручную через GUI

### Проблема: "Unauthorized" при API запросах
**Решение:** 
1. Проверить что пользователь залогинен
2. Проверить роль пользователя
3. Проверить NEXTAUTH_SECRET в .env

### Проблема: TypeScript ошибки после обновления кода
**Решение:**
1. Перезапустить TypeScript server в IDE
2. Удалить `.next` папку
3. Перезапустить dev сервер

---

## 📚 ПОЛЕЗНЫЕ ССЫЛКИ

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth.js Documentation](https://next-auth.js.org)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [React Hooks](https://react.dev/reference/react)

---

## 🤝 СОГЛАШЕНИЯ КОДА

### Именование файлов
- Компоненты: PascalCase (Navbar.tsx)
- API routes: lowercase (route.ts)
- Утилиты: camelCase (auth-utils.ts)
- Типы: PascalCase (next-auth.d.ts)

### Именование переменных
- Компоненты: PascalCase
- Функции: camelCase
- Константы: UPPER_SNAKE_CASE (если глобальные)
- Types/Interfaces: PascalCase

### Комментарии
- Минимальные (код должен быть самодокументируемым)
- Только для сложной логики
- TODO для будущих улучшений

### Импорты
```typescript
// 1. React/Next.js
import { useState } from "react"
import Link from "next/link"

// 2. External libraries
import { prisma } from "@prisma/client"

// 3. Internal imports
import { requireAdmin } from "@/app/lib/auth-utils"
import Navbar from "@/app/components/Navbar"

// 4. Types
import type { User } from "@prisma/client"
```

---

## ✅ ЧЕКЛИСТ ДЛЯ НОВОЙ ФИЧИ

- [ ] Создать/обновить Prisma модели если нужно
- [ ] Запустить `npx prisma generate`
- [ ] Создать API endpoints с правильной авторизацией
- [ ] Создать TypeScript интерфейсы
- [ ] Создать компоненты (UI)
- [ ] Добавить обработку ошибок
- [ ] Тестировать на разных ролях
- [ ] Тестировать mobile responsive
- [ ] Проверить `npm run build` (без ошибок)
- [ ] Обновить MEMORY_BANK.md
- [ ] Обновить README.md если нужно

---

**Конец MEMORY BANK**

> При открытии новой задачи, начни с чтения этого файла чтобы восстановить контекст проекта.
