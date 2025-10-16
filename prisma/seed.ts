import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  const gym1 = await prisma.gym.create({
    data: {
      name: 'CrossFit Central',
    },
  })

  const gym2 = await prisma.gym.create({
    data: {
      name: 'Elite CrossFit',
    },
  })

  console.log('Created gyms:', gym1.name, gym2.name)

  const hashedPassword = await bcrypt.hash('password123', 10)

  const admin = await prisma.user.create({
    data: {
      email: 'admin@test.com',
      name: 'Admin User',
      password: hashedPassword,
      role: 'ADMIN',
      gymId: gym1.id,
    },
  })

  const coach = await prisma.user.create({
    data: {
      email: 'coach@test.com',
      name: 'Coach Mike',
      password: hashedPassword,
      role: 'COACH',
      gymId: gym1.id,
    },
  })

  const athlete = await prisma.user.create({
    data: {
      email: 'athlete@test.com',
      name: 'John Athlete',
      password: hashedPassword,
      role: 'ATHLETE',
      gymId: gym1.id,
    },
  })

  console.log('Created users:', admin.email, coach.email, athlete.email)

  const exercises = await prisma.exercise.createMany({
    data: [
      { name: 'Back Squat', videoUrl: 'https://youtube.com/example1' },
      { name: 'Deadlift', videoUrl: 'https://youtube.com/example2' },
      { name: 'Pull-ups', videoUrl: 'https://youtube.com/example3' },
      { name: 'Push-ups', videoUrl: 'https://youtube.com/example4' },
      { name: 'Box Jumps', videoUrl: 'https://youtube.com/example5' },
      { name: 'Burpees', videoUrl: 'https://youtube.com/example6' },
      { name: 'Double Unders', videoUrl: 'https://youtube.com/example7' },
      { name: 'Thruster', videoUrl: 'https://youtube.com/example8' },
    ],
  })

  console.log('Created exercises:', exercises.count)

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error('Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
