import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireCoachOrAdmin, getSession } from "@/app/lib/auth-utils"
import { BlockType } from "@prisma/client"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const { id } = await params
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workout = await prisma.workout.findFirst({
      where: {
        id,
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
          },
          orderBy: {
            order: "asc",
          },
        },
      },
    })

    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }

    return NextResponse.json(workout)
  } catch (error) {
    console.error("Get workout error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const { id } = await params
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { date, blocks } = body

    const existingWorkout = await prisma.workout.findFirst({
      where: {
        id,
        gymId: session.user.gymId,
      },
    })

    if (!existingWorkout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }

    await prisma.workoutBlock.deleteMany({
      where: {
        workoutId: id,
      },
    })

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

    const workout = await prisma.workout.update({
      where: { id },
      data: {
        ...(date && { date: new Date(date) }),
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

    return NextResponse.json(workout)
  } catch (error) {
    console.error("Update workout error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const { id } = await params
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const workout = await prisma.workout.findFirst({
      where: {
        id,
        gymId: session.user.gymId,
      },
    })

    if (!workout) {
      return NextResponse.json(
        { error: "Workout not found" },
        { status: 404 }
      )
    }

    await prisma.workout.delete({
      where: { id },
    })

    return NextResponse.json({ message: "Workout deleted successfully" })
  } catch (error) {
    console.error("Delete workout error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
