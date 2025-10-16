import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireCoachOrAdmin } from "@/app/lib/auth-utils"

export async function GET() {
  try {
    const exercises = await prisma.exercise.findMany({
      orderBy: {
        name: "asc",
      },
    })

    return NextResponse.json(exercises)
  } catch (error) {
    console.error("Get exercises error:", error)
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
    const { name, videoUrl } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: "Exercise name is required" },
        { status: 400 }
      )
    }

    const existingExercise = await prisma.exercise.findUnique({
      where: { name },
    })

    if (existingExercise) {
      return NextResponse.json(
        { error: "Exercise with this name already exists" },
        { status: 400 }
      )
    }

    const exercise = await prisma.exercise.create({
      data: {
        name,
        videoUrl: videoUrl || null,
      },
    })

    return NextResponse.json(exercise, { status: 201 })
  } catch (error) {
    console.error("Create exercise error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
