# 🏋️ MyWOD Tracker

> **Production-ready CrossFit workout tracking and leaderboard platform**

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-purple)](https://www.prisma.io/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-green)](https://web.dev/progressive-web-apps/)

**Современная платформа для CrossFit залов** с лидербордами, отслеживанием личных рекордов и прогресса атлетов. Работает как веб-приложение и устанавливается на мобильные устройства как PWA.

---

## ✨ Основные возможности

### 🎯 Для атлетов
- 📱 **Mobile-First дизайн** - оптимизирован для смартфонов
- 📊 **Лидерборды** - соревнуйтесь с другими атлетами вашего зала
- 🏆 **Personal Records** - автоматическое отслеживание личных рекордов
- 📈 **История прогресса** - просмотр результатов по каждому упражнению
- ⚡ **Offline режим** - работа без интернета (PWA)
- 🎉 **Мотивация** - уведомления о новых рекордах

### 👨‍🏫 Для тренеров
- 🛠 **Конструктор тренировок** - гибкое создание WOD любой сложности
- 🔀 **Drag-and-Drop** - изменение порядка блоков перетаскиванием
- 📚 **Библиотека упражнений** - единый справочник с видео техники
- 📅 **Календарь тренировок** - планирование на месяц вперед
- 📊 **Статистика** - количество результатов по каждому блоку

### 🔐 Для администраторов
- 👥 **Управление пользователями** - назначение ролей, блокировка
- 🏢 **Multi-tenancy** - поддержка множества залов
- 🎯 **Изоляция данных** - каждый зал видит только свои данные
- 📊 **Статистика** - активность пользователей

---

## 🚀 Быстрый старт

### Требования
- Node.js 18+
- PostgreSQL 14+
- npm или pnpm

### Установка

```bash
# Клонируйте репозиторий
git clone <repo-url>
cd mywodt

# Установите зависимости
npm install

# Скопируйте .env.example в .env
cp .env.example .env

# Настройте переменные окружения в .env
# DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL

# Сгенерируйте Prisma Client
npx prisma generate

# Примените миграции
npx prisma migrate deploy

# Запустите dev сервер
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) в браузере.

---

## 📚 Документация

- **[MEMORY_BANK.md](./MEMORY_BANK.md)** - Полная техническая документация проекта
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Руководство по production deployment
- **[USER_GUIDE.md](./USER_GUIDE.md)** - Руководство пользователя
- **[.env.example](./.env.example)** - Пример конфигурации окружения

---

## 🏗 Технологический стек

**Frontend:**
- Next.js 15 (App Router)
- React 19
- TypeScript 5
- Tailwind CSS 4
- @dnd-kit для Drag-and-Drop

**Backend:**
- Next.js API Routes
- Prisma ORM 6
- PostgreSQL
- NextAuth.js для аутентификации

**PWA:**
- Service Worker для offline работы
- Manifest.json для установки
- Cache API для статических ресурсов

---

## 📦 Структура проекта

```
mywodt/
├── app/                    # Next.js App Router
│   ├── api/               # API endpoints
│   ├── components/        # React компоненты
│   ├── dashboard/         # Dashboard атлета
│   ├── coach/             # Интерфейс тренера
│   └── admin/             # Админ-панель
├── prisma/                # Database schema & migrations
├── public/                # Статические файлы, иконки, manifest
├── DEPLOYMENT.md          # Деплой инструкции
├── MEMORY_BANK.md         # Техническая документация
└── .env.example           # Environment variables template
```

---

## 🎨 Дизайн-система

- **Цвета:** Синий (#2563eb) для primary, серый для neutral
- **Типографика:** Inter шрифт
- **Компоненты:** Tailwind CSS утилиты
- **Иконки:** SVG icons
- **Responsive:** Mobile-first подход

---

## 🔒 Безопасность

- ✅ Bcrypt для хеширования паролей
- ✅ JWT токены для сессий (NextAuth)
- ✅ Role-based access control (RBAC)
- ✅ Multi-tenancy изоляция данных
- ✅ SQL injection защита (Prisma)
- ✅ XSS защита (React)

---

## 🚀 Production Deployment

### Варианты хостинга:

**1. Vercel (Рекомендуется)**
```bash
# Push в GitHub
git push

# Import в Vercel
# Настройте environment variables
# Deploy!
```

**2. VPS (Ubuntu/Debian)**
См. подробные инструкции в [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## 📊 Статус реализации

### ✅ Phase 0 - Architectural Foundation (Completed)
- Next.js 15 with TypeScript and App Router
- Tailwind CSS for styling
- Prisma ORM with PostgreSQL
- NextAuth.js for authentication
- Multi-tenancy architecture (multiple gyms support)
- Role-based access control (Admin, Coach, Athlete)
- User registration and login pages
- Basic dashboard
- Database schema with all required models

### ✅ Phase 1 - Core System & MVP for Administrators (Completed)
- **Admin Panel** (`/admin`) - Full control over the system:
  - View and manage all users with gym filtering
  - Assign/remove Coach role
  - Block/unblock users
  - Create, edit, and delete gyms
  - User statistics (number of results)
- **Exercise Library** (`/coach/exercises`) - For coaches and admins:
  - Create, edit, and delete exercises
  - Add video URLs for technique demonstration
  - Search functionality
  - Prevents duplicate exercise names
- **Navigation System**:
  - Role-based navbar with dynamic menu items
  - Sign out functionality
  - Protected routes with middleware
- **API Endpoints**:
  - `/api/admin/users` - User management
  - `/api/admin/users/[id]` - Update user role and blocked status
  - `/api/gyms` - Gym CRUD operations
  - `/api/exercises` - Exercise CRUD operations

### Database Models
- **Gym** - Represents CrossFit gyms/teams
- **User** - Users with roles (Admin, Coach, Athlete)
- **Exercise** - Library of exercises with video links
- **Workout** - Daily workouts for each gym
- **WorkoutBlock** - Dynamic workout blocks (For Time, AMRAP, EMOM, etc.)
- **BlockContent** - Exercise details within blocks
- **Result** - Athlete results with JSON flexible format
- **PersonalRecord** - Tracking personal records

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (or use Prisma's local dev database)

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Set up environment variables:
The `.env` file is already created. Update `DATABASE_URL` if needed and change `NEXTAUTH_SECRET` for production:
```
DATABASE_URL="your-postgresql-connection-string"
NEXTAUTH_SECRET="your-secret-key-change-this-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

3. Initialize the database:
```bash
# Push schema to database (creates tables)
npm run db:push

# Seed database with test data
npm run db:seed
```

This will create:
- 2 test gyms (CrossFit Central, Elite CrossFit)
- 3 test users:
  - Admin: admin@test.com / password123
  - Coach: coach@test.com / password123
  - Athlete: athlete@test.com / password123
- 8 sample exercises

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Available Scripts

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push schema changes to database
npm run db:seed      # Seed database with test data
npm run db:studio    # Open Prisma Studio (database GUI)
```

## Project Structure

```
mywodt/
├── app/
│   ├── admin/              # Admin panel (future)
│   ├── api/                # API routes
│   │   ├── auth/
│   │   │   ├── [...nextauth]/  # NextAuth configuration
│   │   │   └── signup/         # User registration endpoint
│   │   └── gyms/           # Gym management endpoints
│   ├── auth/               # Authentication pages
│   │   ├── signin/
│   │   └── signup/
│   ├── coach/              # Coach interface (future)
│   ├── components/         # Reusable components
│   ├── dashboard/          # Athlete dashboard
│   ├── lib/                # Utilities
│   │   ├── auth.ts         # NextAuth configuration
│   │   └── prisma.ts       # Prisma client
│   ├── types/              # TypeScript type definitions
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing page
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Database seeding script
├── middleware.ts           # Authentication middleware
└── package.json
```

## Authentication Flow

1. Users can register at `/auth/signup` by selecting their gym
2. Default role is `ATHLETE`
3. Login at `/auth/signin`
4. After login, users are redirected to `/dashboard`
5. Middleware protects routes based on user roles:
   - `/admin/*` - Only ADMIN role
   - `/coach/*` - COACH and ADMIN roles
   - `/dashboard/*` - All authenticated users

## Next Steps (From TZ)

### ✅ Phase 1: Core System & MVP for Administrators (Completed)
- [x] Admin panel for user management
- [x] Gym management (create, edit, delete)
- [x] Assign/remove coach roles
- [x] Block/unblock users
- [x] Exercise library CRUD for coaches

### Phase 2: Workout Builder (Next)
- [ ] Dynamic workout builder interface
- [ ] Drag-and-drop block ordering
- [ ] Multiple block types support
- [ ] Exercise search and selection
- [ ] Rx/Scaled parameters

### Phase 3: Athlete Experience (Mobile-First)
- [ ] Display today's workout
- [ ] Dynamic result input components
- [ ] Leaderboard with filters (Rx/Scaled)
- [ ] Personal records tracking
- [ ] Progress history and charts

### Phase 4: Launch & PWA
- [ ] Deploy to production server
- [ ] PWA implementation
- [ ] Offline support
- [ ] Beta testing

## Technologies

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js with JWT
- **Deployment**: Ready for VPS deployment

## Database Schema Highlights

The schema is designed for maximum flexibility:
- **Multi-tenancy**: Each gym's data is isolated
- **Dynamic blocks**: Workouts can have any number of blocks of different types
- **Flexible results**: JSON field allows storing different result formats (time, reps, weight, etc.)
- **Personal records**: Automatic tracking for weightlifting exercises
- **Scalability**: Indexed for performance with many users

## License

This project is private and not licensed for public use.
