import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { requireAdmin } from "@/app/lib/auth-utils"

export async function GET() {
  try {
    const gyms = await prisma.gym.findMany({
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    })

    return NextResponse.json(gyms)
  } catch (error) {
    console.error("Get gyms error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const authError = await requireAdmin()
  if (authError) return authError

  try {
    const { name } = await request.json()

    if (!name) {
      return NextResponse.json(
        { error: "Gym name is required" },
        { status: 400 }
      )
    }

    const gym = await prisma.gym.create({
      data: { name },
    })

    return NextResponse.json(gym, { status: 201 })
  } catch (error) {
    console.error("Create gym error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
