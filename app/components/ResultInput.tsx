"use client"

import { useState } from "react"

interface Props {
  blockId: string
  blockType: string
  onSuccess: () => void
  onCancel: () => void
}

export default function ResultInput({ blockId, blockType, onSuccess, onCancel }: Props) {
  const [scalingType, setScalingType] = useState<"RX" | "SCALED">("RX")
  const [notes, setNotes] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [minutes, setMinutes] = useState("")
  const [seconds, setSeconds] = useState("")
  const [rounds, setRounds] = useState("")
  const [reps, setReps] = useState("")
  const [weight, setWeight] = useState("")
  const [totalReps, setTotalReps] = useState("")
  const [customValue, setCustomValue] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    let value: Record<string, unknown> = {}

    try {
      switch (blockType) {
        case "FOR_TIME":
          const min = parseInt(minutes) || 0
          const sec = parseInt(seconds) || 0
          if (min === 0 && sec === 0) {
            setError("Введите время")
            setLoading(false)
            return
          }
          value = {
            minutes: min,
            seconds: sec,
            totalSeconds: min * 60 + sec,
            time: `${min}:${sec.toString().padStart(2, "0")}`,
          }
          break

        case "AMRAP":
          const r = parseInt(rounds) || 0
          const rp = parseInt(reps) || 0
          if (r === 0 && rp === 0) {
            setError("Введите раунды и повторения")
            setLoading(false)
            return
          }
          value = {
            rounds: r,
            reps: rp,
            totalReps: r * 100 + rp,
          }
          break

        case "EMOM":
          const total = parseInt(totalReps) || 0
          if (total === 0) {
            setError("Введите общее количество повторений")
            setLoading(false)
            return
          }
          value = {
            totalReps: total,
          }
          break

        case "WEIGHTLIFTING":
          const w = parseFloat(weight) || 0
          if (w === 0) {
            setError("Введите вес")
            setLoading(false)
            return
          }
          value = {
            weight: w,
            unit: "kg",
          }
          break

        case "CUSTOM":
          if (!customValue.trim()) {
            setError("Введите результат")
            setLoading(false)
            return
          }
          value = {
            result: customValue.trim(),
          }
          break

        default:
          setError("Неизвестный тип блока")
          setLoading(false)
          return
      }

      const response = await fetch("/api/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          blockId,
          value,
          notes: notes.trim() || null,
          scalingType,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Не удалось сохранить результат")
        setLoading(false)
        return
      }

      if (data.isNewPR) {
        alert("🎉 Поздравляем! Новый личный рекорд!")
      }

      onSuccess()
    } catch (err) {
      console.error("Submit result error:", err)
      setError("Произошла ошибка при сохранении результата")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setScalingType("RX")}
          className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
            scalingType === "RX"
              ? "bg-blue-600 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
        >
          Rx
        </button>
        <button
          type="button"
          onClick={() => setScalingType("SCALED")}
          className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-colors ${
            scalingType === "SCALED"
              ? "bg-purple-600 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
        >
          Scaled
        </button>
      </div>

      <div className="space-y-3">
        {blockType === "FOR_TIME" && (
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Минуты
              </label>
              <input
                type="number"
                min="0"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Секунды
              </label>
              <input
                type="number"
                min="0"
                max="59"
                value={seconds}
                onChange={(e) => setSeconds(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
          </div>
        )}

        {blockType === "AMRAP" && (
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Раундов
              </label>
              <input
                type="number"
                min="0"
                value={rounds}
                onChange={(e) => setRounds(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Повторений
              </label>
              <input
                type="number"
                min="0"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
          </div>
        )}

        {blockType === "EMOM" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Общее количество повторений
            </label>
            <input
              type="number"
              min="0"
              value={totalReps}
              onChange={(e) => setTotalReps(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
            />
          </div>
        )}

        {blockType === "WEIGHTLIFTING" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Вес (кг)
            </label>
            <input
              type="number"
              min="0"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="0"
            />
          </div>
        )}

        {blockType === "CUSTOM" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Результат
            </label>
            <input
              type="text"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Введите ваш результат"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Заметки (необязательно)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Ваши комментарии к тренировке..."
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          {loading ? "Сохранение..." : "Сохранить результат"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 bg-slate-200 hover:bg-slate-300 disabled:bg-slate-100 text-slate-700 font-semibold py-3 px-6 rounded-lg transition-colors"
        >
          Отмена
        </button>
      </div>
    </form>
  )
}
