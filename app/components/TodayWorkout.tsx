"use client"

import { useEffect, useState } from "react"
import WorkoutBlockCard from "./WorkoutBlockCard"

interface Exercise {
  id: string
  name: string
  videoUrl?: string | null
}

interface BlockContent {
  id: string
  description: string
  recommendedWeightRx?: string | null
  recommendedWeightScaled?: string | null
  exercise: Exercise
}

interface Result {
  id: string
  value: Record<string, unknown>
  notes?: string | null
  scalingType: "RX" | "SCALED"
}

interface WorkoutBlock {
  id: string
  title: string
  type: string
  order: number
  contents: BlockContent[]
  results: Result[]
}

interface Workout {
  id: string
  date: string
  blocks: WorkoutBlock[]
}

export default function TodayWorkout() {
  const [workout, setWorkout] = useState<Workout | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTodayWorkout()
  }, [])

  const fetchTodayWorkout = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/workouts/today")
      
      if (response.status === 404) {
        setWorkout(null)
        setError(null)
        return
      }

      if (!response.ok) {
        throw new Error("Failed to fetch workout")
      }

      const data = await response.json()
      setWorkout(data)
      setError(null)
    } catch (err) {
      console.error("Error fetching workout:", err)
      setError("Не удалось загрузить тренировку")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchTodayWorkout}
          className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
        >
          Попробовать снова
        </button>
      </div>
    )
  }

  if (!workout) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
        <h3 className="text-xl font-semibold text-slate-700 mb-2">
          Нет тренировки на сегодня
        </h3>
        <p className="text-slate-600">
          Ваш тренер ещё не опубликовал тренировку на сегодня. Зайдите позже!
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          Тренировка на сегодня
        </h2>
        <p className="text-slate-600">
          {new Date(workout.date).toLocaleDateString("ru-RU", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="space-y-4">
        {workout.blocks.map((block) => (
          <WorkoutBlockCard
            key={block.id}
            block={block}
            onResultSubmitted={fetchTodayWorkout}
          />
        ))}
      </div>
    </div>
  )
}
