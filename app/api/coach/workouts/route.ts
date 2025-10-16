import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireCoachOrAdmin, getSession } from "@/app/lib/auth-utils"
import { BlockType } from "@prisma/client"

export async function GET() {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workouts = await prisma.workout.findMany({
      where: {
        gymId: session.user.gymId,
      },
      include: {
        blocks: {
          include: {
            contents: {
              include: {
                exercise: true,
              },
            },
            _count: {
              select: {
                results: true,
              },
            },
          },
          orderBy: {
            order: "asc",
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    })

    return NextResponse.json(workouts)
  } catch (error) {
    console.error("Get workouts error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { date, blocks } = body

    if (!date || !blocks || !Array.isArray(blocks)) {
      return NextResponse.json(
        { error: "Invalid request data" },
        { status: 400 }
      )
    }

    const existingWorkout = await prisma.workout.findUnique({
      where: {
        gymId_date: {
          gymId: session.user.gymId,
          date: new Date(date),
        },
      },
    })

    if (existingWorkout) {
      return NextResponse.json(
        { error: "Workout for this date already exists" },
        { status: 400 }
      )
    }

    interface BlockData {
      title: string
      type: BlockType
      contents: {
        description: string
        recommendedWeightRx?: string
        recommendedWeightScaled?: string
        exerciseId: string
      }[]
    }

    const workout = await prisma.workout.create({
      data: {
        date: new Date(date),
        gymId: session.user.gymId,
        blocks: {
          create: (blocks as BlockData[]).map((block, index) => ({
            title: block.title,
            type: block.type,
            order: index,
            contents: {
              create: block.contents.map((content) => ({
                description: content.description,
                recommendedWeightRx: content.recommendedWeightRx,
                recommendedWeightScaled: content.recommendedWeightScaled,
                exerciseId: content.exerciseId,
              })),
            },
          })),
        },
      },
      include: {
        blocks: {
          include: {
            contents: {
              include: {
                exercise: true,
              },
            },
          },
          orderBy: {
            order: "asc",
          },
        },
      },
    })

    return NextResponse.json(workout, { status: 201 })
  } catch (error) {
    console.error("Create workout error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
