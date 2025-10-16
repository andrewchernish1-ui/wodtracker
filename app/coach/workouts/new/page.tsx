"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import ProtectedLayout from "@/app/components/ProtectedLayout"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import WorkoutBlockComponent from "@/app/components/WorkoutBlockComponent"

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

const BLOCK_TYPES = [
  { value: "FOR_TIME", label: "For Time" },
  { value: "AMRAP", label: "AMRAP" },
  { value: "EMOM", label: "EMOM" },
  { value: "WEIGHTLIFTING", label: "Weightlifting" },
  { value: "CUSTOM", label: "Custom" },
]

export default function NewWorkoutPage() {
  const router = useRouter()
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [blocks, setBlocks] = useState<WorkoutBlock[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const addBlock = () => {
    const newBlock: WorkoutBlock = {
      id: `temp-${Date.now()}`,
      title: "",
      type: "FOR_TIME",
      contents: [],
    }
    setBlocks([...blocks, newBlock])
  }

  const updateBlock = (id: string, field: string, value: BlockContent[] | string) => {
    setBlocks(
      blocks.map((block) =>
        block.id === id ? { ...block, [field]: value } : block
      )
    )
  }

  const deleteBlock = (id: string) => {
    setBlocks(blocks.filter((block) => block.id !== id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setBlocks((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (blocks.length === 0) {
      setError("Please add at least one block")
      return
    }

    const hasEmptyTitle = blocks.some((block) => !block.title.trim())
    if (hasEmptyTitle) {
      setError("All blocks must have a title")
      return
    }

    const hasEmptyContents = blocks.some((block) => block.contents.length === 0)
    if (hasEmptyContents) {
      setError("All blocks must have at least one exercise")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/coach/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          blocks: blocks.map((block) => ({
            title: block.title,
            type: block.type,
            contents: block.contents,
          })),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Failed to create workout")
        return
      }

      router.push("/coach/workouts")
    } catch {
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Create Workout
          </h1>
          <p className="text-slate-600">
            Build your workout by adding blocks and exercises
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <label
              htmlFor="date"
              className="block text-sm font-medium text-slate-700 mb-2"
            >
              Workout Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full md:w-64 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-slate-900">
                Workout Blocks
              </h2>
              <button
                type="button"
                onClick={addBlock}
                className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
              >
                + Add Block
              </button>
            </div>

            {blocks.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
                <p className="text-slate-500 mb-4">No blocks yet</p>
                <button
                  type="button"
                  onClick={addBlock}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
                >
                  Add Your First Block
                </button>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={blocks.map((b) => b.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4">
                    {blocks.map((block, index) => (
                      <WorkoutBlockComponent
                        key={block.id}
                        block={block}
                        index={index}
                        blockTypes={BLOCK_TYPES}
                        onUpdate={updateBlock}
                        onDelete={deleteBlock}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading || blocks.length === 0}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create Workout"}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="px-8 bg-slate-200 text-slate-700 py-3 rounded-lg font-semibold hover:bg-slate-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </ProtectedLayout>
  )
}
