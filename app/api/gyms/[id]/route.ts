import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireAdmin } from "@/app/lib/auth-utils"

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await params
    const { name } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: "Gym name is required" },
        { status: 400 }
      )
    }

    const gym = await prisma.gym.update({
      where: { id },
      data: { name },
    })

    return NextResponse.json(gym)
  } catch (error) {
    console.error("Update gym error:", error)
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
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { id } = await params

    await prisma.gym.delete({
      where: { id },
    })

    return NextResponse.json({ message: "Gym deleted successfully" })
  } catch (error) {
    console.error("Delete gym error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
