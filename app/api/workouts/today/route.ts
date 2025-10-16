import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { getSession } from "@/app/lib/auth-utils"

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const workout = await prisma.workout.findUnique({
      where: {
        gymId_date: {
          gymId: session.user.gymId,
          date: today,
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
            results: {
              where: {
                userId: session.user.id,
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
        { message: "No workout for today" },
        { status: 404 }
      )
    }

    return NextResponse.json(workout)
  } catch (error) {
    console.error("Get today's workout error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
