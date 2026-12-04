"use client"

import { useState } from "react"
import { usePractices, localDay, type Practice } from "@/lib/supabase/use-practices"
import { useCalendar } from "./calendar-provider"
import { Plus, X, Circle, CheckCircle2, Pause } from "lucide-react"
import { cn } from "@/lib/utils"


interface BecomingPracticesProps {
  month: string
  year: number
}

export function BecomingPractices({ month, year }: BecomingPracticesProps) {
  const { practices, ready, busy, status, legacy, importLegacy, dismissLegacy, retry, add, remove, edit, pause, toggle } = usePractices(year, month)
  const { today } = useCalendar()
  const currentMonth = today.getFullYear() === year && today.toLocaleString("en-US", {month:"long"}).toLowerCase() === month
  const [newPractice, setNewPractice] = useState("")
  const [isAdding, setIsAdding] = useState(false)

  const addPractice = () => {
    if (!newPractice.trim() || busy) return
    void add(newPractice.trim())
    setNewPractice("")
    setIsAdding(false)
  }

  if (!ready) return <p role="status" className="text-center">{status}</p>

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-card/50 backdrop-blur-sm rounded-lg p-8 border border-grape-soda/20">
        <div className="mb-8">
          <h2 className="font-serif text-3xl font-light text-ink mb-2">Becoming Practices</h2>
          <p className="text-grape-soda text-sm">Small, repeatable baby steps</p>
        </div>

        <p role="status" className="text-sm mb-3">{status} {status.startsWith("Not confirmed") && <button onClick={retry} disabled={busy} className="underline">Retry save</button>}</p>
        {legacy && <div className="mb-4 text-sm"><p>{legacy.length} older practices found on this browser. Review them and import only if they belong to you.</p><ul className="list-disc pl-5 my-2">{legacy.map((p,i)=><li key={i}>{p.text} — {p.completedDays.length} recorded dates{p.isPaused ? " (paused)" : ""}</li>)}</ul><button disabled={busy} className="underline mr-4" onClick={() => { if (window.confirm("Import these practices into your signed-in account?")) void importLegacy() }}>Import my practices</button><button disabled={busy} className="underline" onClick={dismissLegacy}>Not now</button></div>}
        {!currentMonth && <p className="text-sm mb-3">Daily check-ins are available for the current month.</p>}
        <fieldset disabled={busy} className="space-y-3">
          {practices.map((practice) => (
            <PracticeItem
              key={practice.id}
              practice={practice}
              today={localDay(today)}
              canComplete={currentMonth}
              onToggle={() => void toggle(practice, new Date())}
              onRemove={() => { if (window.confirm("Remove this practice and its completion history?")) void remove(practice.id) }}
              onTogglePause={() => void pause(practice)}
              onUpdateText={(text) => void edit(practice.id, text)}
            />
          ))}

          {practices.length === 0 && !isAdding && (
            <div className="text-center py-12 text-dusk-blue/70">
              <p className="font-serif text-lg mb-4">No practices yet</p>
              <p className="text-sm">Start with 3-7 small, repeatable actions</p>
            </div>
          )}

          {isAdding ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={newPractice}
                onChange={(e) => setNewPractice(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addPractice()
                  if (e.key === "Escape") {
                    setIsAdding(false)
                    setNewPractice("")
                  }
                }}
                placeholder="e.g., Write for 10 minutes..."
                className="flex-1 px-4 py-3 bg-paper border border-silver/30 rounded-md focus:outline-none focus:ring-2 focus:ring-dusk-blue/50 text-ink"
                autoFocus
              />
              <button
                onClick={addPractice}
                className="px-4 py-3 bg-dusk-blue text-white rounded-md hover:bg-pacific-blue transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setIsAdding(false)
                  setNewPractice("")
                }}
                className="px-4 py-3 bg-transparent border border-silver/30 text-grape-soda rounded-md hover:bg-grape-soda/20 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-transparent border border-dashed border-silver/40 text-dusk-blue rounded-md hover:border-dusk-blue hover:text-pacific-blue transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Practice
            </button>
          )}
        </fieldset>

        {practices.length > 0 && (
          <div className="mt-8 pt-6 border-t border-grape-soda/20">
            <p className="text-xs text-grape-soda/70 text-center">
              Progress is felt, not measured. Missed days are neutral.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

interface PracticeItemProps {
  practice: Practice
  today: string
  canComplete: boolean
  onToggle: () => void
  onRemove: () => void
  onTogglePause: () => void
  onUpdateText: (text: string) => void
}

function PracticeItem({ practice, today, canComplete, onToggle, onRemove, onTogglePause, onUpdateText }: PracticeItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(practice.text)
  const isCompletedToday = practice.completedDays.includes(today)

  const depthOpacity = 1

  const handleSaveEdit = () => {
    if (editText.trim()) {
      onUpdateText(editText)
    }
    setIsEditing(false)
  }

  return (
    <div
      className={cn(
        "group relative flex items-center gap-3 p-4 rounded-lg border transition-all",
        practice.isPaused ? "bg-silver/20 border-silver/30" : "bg-paper border-silver/20 hover:border-grape-soda/50",
      )}
    >
      <button
        onClick={onToggle}
        disabled={practice.isPaused || !canComplete}
        aria-label={isCompletedToday ? "Undo today’s completion" : "Mark complete today"}
        aria-pressed={isCompletedToday}
        className={cn(
          "flex-shrink-0 transition-all",
          practice.isPaused ? "opacity-40 cursor-not-allowed" : "hover:scale-110",
        )}
        style={{ opacity: practice.isPaused ? 0.4 : depthOpacity }}
      >
        {isCompletedToday ? (
          <CheckCircle2 className="w-6 h-6 text-pacific-blue" />
        ) : (
          <Circle className="w-6 h-6 text-silver" />
        )}
      </button>

      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSaveEdit()
            if (e.key === "Escape") {
              setEditText(practice.text)
              setIsEditing(false)
            }
          }}
          className="flex-1 px-2 py-1 bg-transparent border-b border-dusk-blue focus:outline-none text-ink"
          autoFocus
        />
      ) : (
        <p
          onClick={() => { if (!practice.isPaused) { setEditText(practice.text); setIsEditing(true) } }}
          className={cn(
            "flex-1 text-ink leading-relaxed cursor-pointer",
            practice.isPaused && "text-silver line-through",
          )}
        >
          {practice.text}
        </p>
      )}

      <div className="flex items-center gap-1 opacity-100 transition-opacity">
        <button
          onClick={onTogglePause}
          className="p-2 text-grape-soda hover:text-dusk-blue transition-colors"
          title={practice.isPaused ? "Resume practice" : "Pause practice"}
        >
          <Pause className="w-4 h-4" />
        </button>
        <button
          onClick={onRemove}
          className="p-2 text-grape-soda hover:text-vintage-berry transition-colors"
          title="Remove practice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
