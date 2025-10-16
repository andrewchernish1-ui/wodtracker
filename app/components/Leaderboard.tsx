"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"

interface User {
  id: string
  name: string | null
  email: string
}

interface Result {
  id: string
  value: Record<string, unknown>
  notes?: string | null
  scalingType: "RX" | "SCALED"
  user: User
}

interface Props {
  blockId: string
  blockType: string
}

export default function Leaderboard({ blockId, blockType }: Props) {
  const { data: session } = useSession()
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"ALL" | "RX" | "SCALED">("ALL")

  useEffect(() => {
    fetchResults()
  }, [blockId])

  const fetchResults = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/results?blockId=${blockId}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch results")
      }

      const data = await response.json()
      setResults(data)
    } catch (error) {
      console.error("Error fetching results:", error)
    } finally {
      setLoading(false)
    }
  }

  const sortResults = (results: Result[]) => {
    return [...results].sort((a, b) => {
      if (blockType === "FOR_TIME") {
        const aTime = (a.value.totalSeconds as number) || 0
        const bTime = (b.value.totalSeconds as number) || 0
        return aTime - bTime
      } else if (blockType === "AMRAP" || blockType === "EMOM") {
        const aReps = (a.value.totalReps as number) || 0
        const bReps = (b.value.totalReps as number) || 0
        return bReps - aReps
      } else if (blockType === "WEIGHTLIFTING") {
        const aWeight = (a.value.weight as number) || 0
        const bWeight = (b.value.weight as number) || 0
        return bWeight - aWeight
      }
      return 0
    })
  }

  const filteredResults = filter === "ALL" 
    ? results 
    : results.filter(r => r.scalingType === filter)

  const sortedResults = sortResults(filteredResults)

  const formatValue = (value: Record<string, unknown>) => {
    if (blockType === "FOR_TIME") {
      return value.time as string
    } else if (blockType === "AMRAP") {
      return `${value.rounds} раундов + ${value.reps} повт.`
    } else if (blockType === "EMOM") {
      return `${value.totalReps} повторений`
    } else if (blockType === "WEIGHTLIFTING") {
      return `${value.weight} ${value.unit}`
    } else if (blockType === "CUSTOM") {
      return value.result as string
    }
    return JSON.stringify(value)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-8 text-slate-600">
        Пока нет результатов. Будьте первым!
      </div>
    )
  }

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center mb-4">
        <h4 className="text-lg font-semibold text-slate-800">
          Лидерборд ({sortedResults.length})
        </h4>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1 text-sm font-semibold rounded transition-colors ${
              filter === "ALL"
                ? "bg-slate-700 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            Все
          </button>
          <button
            onClick={() => setFilter("RX")}
            className={`px-3 py-1 text-sm font-semibold rounded transition-colors ${
              filter === "RX"
                ? "bg-blue-600 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            Rx
          </button>
          <button
            onClick={() => setFilter("SCALED")}
            className={`px-3 py-1 text-sm font-semibold rounded transition-colors ${
              filter === "SCALED"
                ? "bg-purple-600 text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            Scaled
          </button>
        </div>
      </div>

      {/* Desktop view - Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Место
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Атлет
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Результат
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Тип
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                Заметки
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {sortedResults.map((result, index) => {
              const isCurrentUser = session?.user?.id === result.user.id
              return (
                <tr 
                  key={result.id}
                  className={isCurrentUser ? "bg-blue-50" : ""}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`font-bold ${
                      index === 0 ? "text-yellow-600 text-lg" :
                      index === 1 ? "text-slate-400 text-lg" :
                      index === 2 ? "text-orange-600 text-lg" :
                      "text-slate-600"
                    }`}>
                      {index === 0 ? "🥇" : 
                       index === 1 ? "🥈" : 
                       index === 2 ? "🥉" : 
                       `${index + 1}`}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm font-medium text-slate-900">
                      {result.user.name || result.user.email}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs text-blue-600">(Вы)</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm font-semibold text-slate-900">
                      {formatValue(result.value)}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded ${
                      result.scalingType === "RX"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-purple-100 text-purple-700"
                    }`}>
                      {result.scalingType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {result.notes || "-"}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile view - Cards */}
      <div className="md:hidden space-y-3">
        {sortedResults.map((result, index) => {
          const isCurrentUser = session?.user?.id === result.user.id
          return (
            <div 
              key={result.id}
              className={`rounded-lg border p-4 ${
                isCurrentUser ? "bg-blue-50 border-blue-300" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className={`font-bold ${
                    index === 0 ? "text-yellow-600 text-xl" :
                    index === 1 ? "text-slate-400 text-xl" :
                    index === 2 ? "text-orange-600 text-xl" :
                    "text-slate-600"
                  }`}>
                    {index === 0 ? "🥇" : 
                     index === 1 ? "🥈" : 
                     index === 2 ? "🥉" : 
                     `#${index + 1}`}
                  </span>
                  <div>
                    <div className="font-medium text-slate-900">
                      {result.user.name || result.user.email}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs text-blue-600">(Вы)</span>
                      )}
                    </div>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded ${
                  result.scalingType === "RX"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-purple-100 text-purple-700"
                }`}>
                  {result.scalingType}
                </span>
              </div>
              <div className="text-lg font-bold text-slate-900 mb-1">
                {formatValue(result.value)}
              </div>
              {result.notes && (
                <div className="text-sm text-slate-600 mt-2">
                  {result.notes}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
