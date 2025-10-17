const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')

async function main() {
  const prisma = new PrismaClient()

  // Создаем gym
  const gym = await prisma.gym.create({
    data: { name: 'Souyz Sport' }
  })

  console.log('Created gym:', gym.name)

  // Хэшируем пароль
  const hashedPassword = await bcrypt.hash('password123', 10)

  // Создаем пользователей
  const admin = await prisma.user.create({
    data: {
      email: 'admin@test.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      gymId: gym.id
    }
  })

  const coach = await prisma.user.create({
    data: {
      email: 'coach@test.com',
      name: 'Coach Mike',
      password: hashedPassword,
      role: 'COACH',
      gymId: gym.id
    }
  })

  const athlete = await prisma.user.create({
    data: {
      email: 'athlete@test.com',
      name: 'John Athlete',
      password: hashedPassword,
      role: 'ATHLETE',
      gymId: gym.id
    }
  })

  console.log('Created users:')
  console.log('- Admin:', admin.email)
  console.log('- Coach:', coach.email)
  console.log('- Athlete:', athlete.email)

  await prisma.$disconnect()
}

main().catch(console.error)
