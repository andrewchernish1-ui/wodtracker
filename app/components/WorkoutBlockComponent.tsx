"use client"

import { useState, useEffect } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

interface Exercise {
  id: string
  name: string
}

interface BlockContent {
  exerciseId: string
  exerciseName?: string
  description: string
  recommendedWeightRx: string
  recommendedWeightScaled: string
}

interface WorkoutBlock {
  id: string
  title: string
  type: string
  contents: BlockContent[]
}

interface Props {
  block: WorkoutBlock
  index: number
  blockTypes: { value: string; label: string }[]
  onUpdate: (id: string, field: string, value: BlockContent[] | string) => void
  onDelete: (id: string) => void
}

export default function WorkoutBlockComponent({
  block,
  blockTypes,
  onUpdate,
  onDelete,
}: Props) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [showExerciseModal, setShowExerciseModal] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState("")
  const [contentForm, setContentForm] = useState({
    description: "",
    recommendedWeightRx: "",
    recommendedWeightScaled: "",
  })

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  useEffect(() => {
    fetchExercises()
  }, [])

  const fetchExercises = async () => {
    try {
      const response = await fetch("/api/exercises")
      const data = await response.json()
      setExercises(data)
    } catch (error) {
      console.error("Failed to fetch exercises:", error)
    }
  }

  const addExerciseContent = () => {
    if (!selectedExercise) return

    const exercise = exercises.find((ex) => ex.id === selectedExercise)
    if (!exercise) return

    const newContent: BlockContent = {
      exerciseId: selectedExercise,
      exerciseName: exercise.name,
      description: contentForm.description,
      recommendedWeightRx: contentForm.recommendedWeightRx,
      recommendedWeightScaled: contentForm.recommendedWeightScaled,
    }

    onUpdate(block.id, "contents", [...block.contents, newContent])
    setShowExerciseModal(false)
    setSelectedExercise("")
    setSearchQuery("")
    setContentForm({
      description: "",
      recommendedWeightRx: "",
      recommendedWeightScaled: "",
    })
  }

  const removeContent = (index: number) => {
    const newContents = block.contents.filter((_, i) => i !== index)
    onUpdate(block.id, "contents", newContents)
  }

  const filteredExercises = exercises.filter((ex) =>
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div ref={setNodeRef} style={style} className="bg-slate-50 rounded-lg border-2 border-slate-200 p-6">
      <div className="flex items-start gap-4 mb-4">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-2 cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 8h16M4 16h16"
            />
          </svg>
        </button>

        <div className="flex-1 space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Block Title *
              </label>
              <input
                type="text"
                value={block.title}
                onChange={(e) => onUpdate(block.id, "title", e.target.value)}
                placeholder="e.g., Warm-up, Part A, Metcon"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Block Type *
              </label>
              <select
                value={block.type}
                onChange={(e) => onUpdate(block.id, "type", e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {blockTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-slate-700">
                Exercises ({block.contents.length})
              </label>
              <button
                type="button"
                onClick={() => setShowExerciseModal(true)}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition"
              >
                + Add Exercise
              </button>
            </div>

            {block.contents.length === 0 ? (
              <div className="text-sm text-slate-500 italic p-4 border border-dashed border-slate-300 rounded-lg text-center">
                No exercises yet. Click &quot;Add Exercise&quot; to get started.
              </div>
            ) : (
              <div className="space-y-2">
                {block.contents.map((content, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-3 rounded-lg border border-slate-200 flex justify-between items-start"
                  >
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">
                        {content.exerciseName || "Unknown Exercise"}
                      </div>
                      {content.description && (
                        <div className="text-sm text-slate-600 mt-1">
                          {content.description}
                        </div>
                      )}
                      <div className="flex gap-4 mt-2 text-xs text-slate-500">
                        {content.recommendedWeightRx && (
                          <span>Rx: {content.recommendedWeightRx}</span>
                        )}
                        {content.recommendedWeightScaled && (
                          <span>Scaled: {content.recommendedWeightScaled}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeContent(idx)}
                      className="text-red-600 hover:text-red-800 ml-2"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(block.id)}
          className="text-red-600 hover:text-red-800 font-medium"
        >
          Delete Block
        </button>
      </div>

      {showExerciseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Add Exercise</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Search Exercise *
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type to search..."
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg">
                {filteredExercises.length === 0 ? (
                  <div className="p-4 text-center text-slate-500">
                    No exercises found
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredExercises.map((exercise) => (
                      <button
                        key={exercise.id}
                        type="button"
                        onClick={() => setSelectedExercise(exercise.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${
                          selectedExercise === exercise.id
                            ? "bg-blue-50 border-l-4 border-blue-600"
                            : ""
                        }`}
                      >
                        {exercise.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedExercise && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Description / Reps / Rounds
                    </label>
                    <textarea
                      value={contentForm.description}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, description: e.target.value })
                      }
                      placeholder="e.g., 3 rounds of 10 reps, 5-3-1 scheme, etc."
                      rows={3}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Recommended Weight (Rx)
                      </label>
                      <input
                        type="text"
                        value={contentForm.recommendedWeightRx}
                        onChange={(e) =>
                          setContentForm({
                            ...contentForm,
                            recommendedWeightRx: e.target.value,
                          })
                        }
                        placeholder="e.g., 100kg"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Recommended Weight (Scaled)
                      </label>
                      <input
                        type="text"
                        value={contentForm.recommendedWeightScaled}
                        onChange={(e) =>
                          setContentForm({
                            ...contentForm,
                            recommendedWeightScaled: e.target.value,
                          })
                        }
                        placeholder="e.g., 60kg"
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={addExerciseContent}
                disabled={!selectedExercise}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add to Block
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExerciseModal(false)
                  setSelectedExercise("")
                  setSearchQuery("")
                  setContentForm({
                    description: "",
                    recommendedWeightRx: "",
                    recommendedWeightScaled: "",
                  })
                }}
                className="px-6 bg-slate-200 text-slate-700 py-2 rounded-lg font-semibold hover:bg-slate-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
