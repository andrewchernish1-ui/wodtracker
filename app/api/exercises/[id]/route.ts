import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireCoachOrAdmin } from "@/app/lib/auth-utils"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireCoachOrAdmin()
  if (authError) return authError

  try {
    const { id } = await params
    const { name, videoUrl } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: "Exercise name is required" },
        { status: 400 }
      )
    }

    const existingExercise = await prisma.exercise.findFirst({
      where: {
        name,
        NOT: { id },
      },
    })

    if (existingExercise) {
      return NextResponse.json(
        { error: "Exercise with this name already exists" },
        { status: 400 }
      )
    }

    const exercise = await prisma.exercise.update({
      where: { id },
      data: {
        name,
        videoUrl: videoUrl || null,
      },
    })

    return NextResponse.json(exercise)
  } catch (error) {
    console.error("Update exercise error:", error)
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

    await prisma.exercise.delete({
      where: { id },
    })

    return NextResponse.json({ message: "Exercise deleted successfully" })
  } catch (error) {
    console.error("Delete exercise error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
