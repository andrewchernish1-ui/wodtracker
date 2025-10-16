"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut, useSession } from "next-auth/react"

export default function Navbar() {
  const pathname = usePathname()
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <nav className="bg-blue-500 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-xl font-bold">MyWOD Tracker</div>
            <div className="text-sm">Loading...</div>
          </div>
        </div>
      </nav>
    )
  }

  if (!session) return null

  const isActive = (path: string) => {
    return pathname === path ? "bg-blue-700" : "hover:bg-blue-600"
  }

  return (
    <nav className="bg-blue-500 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="text-xl font-bold">
              MyWOD Tracker
            </Link>
            
            <div className="hidden md:flex space-x-2">
              <Link
                href="/dashboard"
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive("/dashboard")}`}
              >
                Dashboard
              </Link>

              <Link
                href="/dashboard/progress"
                className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive("/dashboard/progress")}`}
              >
                Progress
              </Link>

              {(session.user.role === "COACH" || session.user.role === "ADMIN") && (
                <>
                  <Link
                    href="/coach/workouts"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive("/coach/workouts")}`}
                  >
                    Workouts
                  </Link>
                  <Link
                    href="/coach/exercises"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive("/coach/exercises")}`}
                  >
                    Exercises
                  </Link>
                </>
              )}

              {session.user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition ${isActive("/admin")}`}
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <div className="font-medium">{session.user.name || session.user.email}</div>
              <div className="text-blue-100 text-xs">{session.user.role}</div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-md text-sm font-medium transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
