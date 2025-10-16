import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { getSession } from "@/app/lib/auth-utils"

export async function GET(request: Request) {
  try {
    const session = await getSession()
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const blockId = searchParams.get("blockId")

    if (!blockId) {
      return NextResponse.json(
        { error: "blockId is required" },
        { status: 400 }
      )
    }

    const results = await prisma.result.findMany({
      where: {
        blockId,
        user: {
          gymId: session.user.gymId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        value: "asc",
      },
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error("Get results error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { blockId, value, notes, scalingType } = body

    if (!blockId || !value) {
      return NextResponse.json(
        { error: "blockId and value are required" },
        { status: 400 }
      )
    }

    const block = await prisma.workoutBlock.findUnique({
      where: { id: blockId },
      include: {
        workout: true,
        contents: true,
      },
    })

    if (!block) {
      return NextResponse.json(
        { error: "Block not found" },
        { status: 404 }
      )
    }

    if (block.workout.gymId !== session.user.gymId) {
      return NextResponse.json(
        { error: "Forbidden - Cannot submit result for another gym's workout" },
        { status: 403 }
      )
    }

    const existingResult = await prisma.result.findUnique({
      where: {
        userId_blockId: {
          userId: session.user.id,
          blockId,
        },
      },
    })

    if (existingResult) {
      return NextResponse.json(
        { error: "Result already submitted for this block" },
        { status: 400 }
      )
    }

    const result = await prisma.result.create({
      data: {
        userId: session.user.id,
        blockId,
        value,
        notes: notes || null,
        scalingType: scalingType || "RX",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    let isNewPR = false

    if (block.type === "WEIGHTLIFTING" && typeof value === "object" && value !== null && "weight" in value) {
      const weight = Number(value.weight)
      
      if (!isNaN(weight) && block.contents.length > 0) {
        const exerciseId = block.contents[0].exerciseId

        const existingPR = await prisma.personalRecord.findUnique({
          where: {
            userId_exerciseId: {
              userId: session.user.id,
              exerciseId,
            },
          },
        })

        if (!existingPR || weight > existingPR.weight) {
          await prisma.personalRecord.upsert({
            where: {
              userId_exerciseId: {
                userId: session.user.id,
                exerciseId,
              },
            },
            update: {
              weight,
              date: new Date(),
            },
            create: {
              userId: session.user.id,
              exerciseId,
              weight,
              date: new Date(),
            },
          })
          isNewPR = true
        }
      }
    }

    return NextResponse.json({ result, isNewPR }, { status: 201 })
  } catch (error) {
    console.error("Create result error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
