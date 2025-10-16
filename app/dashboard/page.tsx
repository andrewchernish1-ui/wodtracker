import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../lib/auth"
import ProtectedLayout from "../components/ProtectedLayout"
import TodayWorkout from "../components/TodayWorkout"

export default async function Dashboard() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <ProtectedLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TodayWorkout />
      </div>
    </ProtectedLayout>
  )
}
