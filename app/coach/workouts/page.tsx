"use client"

import { useState, useEffect } from "react"
import ProtectedLayout from "@/app/components/ProtectedLayout"
import Link from "next/link"

interface Workout {
  id: string
  date: string
  blocks: {
    id: string
    title: string
    type: string
    _count: {
      results: number
    }
  }[]
}

export default function WorkoutsPage() {
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState(new Date())

  useEffect(() => {
    fetchWorkouts()
  }, [])

  const fetchWorkouts = async () => {
    try {
      const response = await fetch("/api/coach/workouts")
      const data = await response.json()
      setWorkouts(data)
    } catch (error) {
      console.error("Failed to fetch workouts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this workout?")) return

    try {
      const response = await fetch(`/api/coach/workouts/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        await fetchWorkouts()
      }
    } catch (error) {
      console.error("Failed to delete workout:", error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date)
  }

  const getMonthWorkouts = () => {
    return workouts.filter((workout) => {
      const workoutDate = new Date(workout.date)
      return (
        workoutDate.getMonth() === selectedMonth.getMonth() &&
        workoutDate.getFullYear() === selectedMonth.getFullYear()
      )
    })
  }

  const changeMonth = (direction: number) => {
    setSelectedMonth((prev) => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + direction)
      return newDate
    })
  }

  const monthWorkouts = getMonthWorkouts()

  return (
    <ProtectedLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Workouts</h1>
          <Link
            href="/coach/workouts/new"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Create Workout
          </Link>
        </div>

        <div className="mb-6 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => changeMonth(-1)}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
            >
              ← Previous
            </button>
            <h2 className="text-xl font-semibold">
              {selectedMonth.toLocaleString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button
              onClick={() => changeMonth(1)}
              className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition"
            >
              Next →
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-slate-600">Loading workouts...</div>
            </div>
          ) : monthWorkouts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-slate-500">No workouts for this month</div>
              <Link
                href="/coach/workouts/new"
                className="inline-block mt-4 text-blue-600 hover:underline"
              >
                Create your first workout
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {monthWorkouts.map((workout) => (
                <div
                  key={workout.id}
                  className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        {formatDate(workout.date)}
                      </h3>
                      <div className="space-y-1">
                        {workout.blocks.map((block, index) => (
                          <div key={block.id} className="text-sm text-slate-600">
                            <span className="font-medium">
                              Block {index + 1}: {block.title}
                            </span>
                            <span className="ml-2 text-xs text-slate-500">
                              ({block.type.replace("_", " ")})
                            </span>
                            <span className="ml-2 text-xs text-blue-600">
                              {block._count.results} results
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Link
                        href={`/coach/workouts/${workout.id}`}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(workout.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">All Workouts</h3>
          <p className="text-sm text-blue-700 mb-4">
            Total: {workouts.length} workouts created
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {workouts.slice(0, 6).map((workout) => (
              <Link
                key={workout.id}
                href={`/coach/workouts/${workout.id}`}
                className="block p-3 bg-white rounded-lg border border-blue-100 hover:border-blue-300 hover:shadow transition"
              >
                <div className="text-sm font-medium text-slate-900">
                  {formatDate(workout.date)}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {workout.blocks.length} blocks
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </ProtectedLayout>
  )
}
