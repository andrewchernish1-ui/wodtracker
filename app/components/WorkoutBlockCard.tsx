"use client"

import { useState } from "react"
import ResultInput from "./ResultInput"
import Leaderboard from "./Leaderboard"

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

interface Props {
  block: WorkoutBlock
  onResultSubmitted?: () => void
}

const blockTypeLabels: Record<string, string> = {
  FOR_TIME: "For Time",
  AMRAP: "AMRAP",
  EMOM: "EMOM",
  WEIGHTLIFTING: "Weightlifting",
  CUSTOM: "Custom",
}

export default function WorkoutBlockCard({ block, onResultSubmitted }: Props) {
  const [showResultForm, setShowResultForm] = useState(false)
  const hasResult = block.results.length > 0

  const handleResultSuccess = () => {
    setShowResultForm(false)
    if (onResultSubmitted) {
      onResultSubmitted()
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">{block.title}</h3>
          <span className="inline-block mt-1 px-3 py-1 bg-blue-100 text-blue-700 text-sm font-semibold rounded">
            {blockTypeLabels[block.type] || block.type}
          </span>
        </div>
        {hasResult && (
          <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded">
            ✓ Результат записан
          </span>
        )}
      </div>

      <div className="space-y-4 mb-6">
        {block.contents.map((content) => (
          <div key={content.id} className="border-l-4 border-blue-500 pl-4">
            <h4 className="font-semibold text-slate-700">{content.exercise.name}</h4>
            {content.description && (
              <p className="text-slate-600 mt-1">{content.description}</p>
            )}
            {(content.recommendedWeightRx || content.recommendedWeightScaled) && (
              <div className="mt-2 text-sm text-slate-500">
                {content.recommendedWeightRx && (
                  <span className="mr-4">
                    <strong>Rx:</strong> {content.recommendedWeightRx}
                  </span>
                )}
                {content.recommendedWeightScaled && (
                  <span>
                    <strong>Scaled:</strong> {content.recommendedWeightScaled}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {hasResult ? (
        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
          <h4 className="font-semibold text-green-800 mb-2">Ваш результат:</h4>
          <div className="space-y-2">
            {block.results.map((result) => (
              <div key={result.id}>
                <p className="text-slate-700">
                  <span className="font-semibold">Тип:</span>{" "}
                  <span className={result.scalingType === "RX" ? "text-blue-600" : "text-purple-600"}>
                    {result.scalingType}
                  </span>
                </p>
                <p className="text-slate-700">
                  <span className="font-semibold">Результат:</span>{" "}
                  {JSON.stringify(result.value)}
                </p>
                {result.notes && (
                  <p className="text-slate-600 text-sm mt-1">
                    <span className="font-semibold">Заметки:</span> {result.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowResultForm(!showResultForm)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          {showResultForm ? "Скрыть форму" : "Записать результат"}
        </button>
      )}

      {showResultForm && !hasResult && (
        <div className="mt-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <ResultInput
            blockId={block.id}
            blockType={block.type}
            onSuccess={handleResultSuccess}
            onCancel={() => setShowResultForm(false)}
          />
        </div>
      )}

      <Leaderboard blockId={block.id} blockType={block.type} />
    </div>
  )
}
