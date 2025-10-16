import { NextResponse } from "next/server"
import { prisma } from "@/app/lib/prisma"
import { getSession } from "@/app/lib/auth-utils"

export async function GET() {
  try {
    const session = await getSession()
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const personalRecords = await prisma.personalRecord.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        exercise: true,
      },
      orderBy: {
        date: "desc",
      },
    })

    return NextResponse.json(personalRecords)
  } catch (error) {
    console.error("Get personal records error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
