import { getServerSession } from "next-auth"
import { authOptions } from "./auth"
import { NextResponse } from "next/server"

export async function requireAdmin() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  if (session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Forbidden - Admin access required" },
      { status: 403 }
    )
  }

  return null
}

export async function requireCoachOrAdmin() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "COACH") {
    return NextResponse.json(
      { error: "Forbidden - Coach or Admin access required" },
      { status: 403 }
    )
  }

  return null
}

export async function getSession() {
  return await getServerSession(authOptions)
}
