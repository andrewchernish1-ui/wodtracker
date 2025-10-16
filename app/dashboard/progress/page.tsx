import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/app/lib/auth"
import ProtectedLayout from "@/app/components/ProtectedLayout"
import PersonalRecordsList from "@/app/components/PersonalRecordsList"

export default async function ProgressPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <ProtectedLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Ваш прогресс
          </h1>
          <p className="text-slate-600">
            Отслеживайте свои личные рекорды и прогресс в упражнениях
          </p>
        </div>

        <PersonalRecordsList />
      </div>
    </ProtectedLayout>
  )
}
