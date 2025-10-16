"use client"

import { useEffect, useState } from "react"

interface Exercise {
  id: string
  name: string
  videoUrl?: string | null
}

interface PersonalRecord {
  id: string
  weight: number
  date: string
  exercise: Exercise
}

export default function PersonalRecordsList() {
  const [records, setRecords] = useState<PersonalRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecords()
  }, [])

  const fetchRecords = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/personal-records")
      
      if (!response.ok) {
        throw new Error("Failed to fetch personal records")
      }

      const data = await response.json()
      setRecords(data)
      setError(null)
    } catch (err) {
      console.error("Error fetching personal records:", err)
      setError("Не удалось загрузить личные рекорды")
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
          onClick={fetchRecords}
          className="mt-4 text-blue-600 hover:text-blue-700 font-semibold"
        >
          Попробовать снова
        </button>
      </div>
    )
  }

  if (records.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
        <h3 className="text-xl font-semibold text-slate-700 mb-2">
          Личных рекордов пока нет
        </h3>
        <p className="text-slate-600">
          Ваши личные рекорды в силовых упражнениях будут отображаться здесь после первого результата
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-xl font-semibold text-slate-800">
          Личные рекорды ({records.length})
        </h2>
      </div>

      <div className="divide-y divide-slate-200">
        {records.map((record) => (
          <div 
            key={record.id}
            className="p-6 hover:bg-slate-50 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-slate-800 mb-1">
                  {record.exercise.name}
                </h3>
                <p className="text-sm text-slate-600">
                  Установлен:{" "}
                  {new Date(record.date).toLocaleDateString("ru-RU", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">
                  {record.weight}
                  <span className="text-lg text-slate-600 ml-1">кг</span>
                </div>
              </div>
            </div>
            
            {record.exercise.videoUrl && (
              <a
                href={record.exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center mt-3 text-sm text-blue-600 hover:text-blue-700"
              >
                <svg
                  className="w-4 h-4 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Посмотреть технику
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
