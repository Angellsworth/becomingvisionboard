"use client"

import { useState } from "react"
import { useMonthlyText } from "@/lib/supabase/use-monthly-text"
import { Sparkles } from "lucide-react"

interface BecomingDirectionProps {
  month: string
  year: number
}

export function BecomingDirection({ month, year }: BecomingDirectionProps) {
  const { value: direction, change: setDirection, ready, status, dirty, legacy, importLegacy, dismissLegacy, retry } = useMonthlyText(year, month, "direction")
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4 sm:p-8 border border-grape-soda/20">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-6 h-6 text-pacific-blue" />
          <h2 className="font-serif text-2xl font-light text-ink">Becoming Direction</h2>
        </div>

        <div className="space-y-2">
          <label htmlFor="becoming-direction" className="block font-serif text-lg text-dusk-blue">This month I am becoming...</label>

          <p role="status" className="text-sm">{status} {dirty && (status.startsWith("Not saved") || status.startsWith("Recovered draft")) && <button type="button" onClick={retry} className="underline">Retry save</button>}</p>
          {legacy && <div className="text-sm"><p>Older intentions were found on this browser. Import only if they belong to you.</p><button type="button" className="underline mr-4" onClick={importLegacy}>Import my intention</button><button type="button" className="underline" onClick={dismissLegacy}>Not now</button></div>}
          {!ready ? null : isEditing ? (
            <textarea
              id="becoming-direction"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              onBlur={() => setIsEditing(false)}
              placeholder="someone who..."
              className="w-full px-4 py-3 bg-paper border border-silver/30 rounded-md focus:outline-none focus:ring-2 focus:ring-dusk-blue/50 text-ink text-base leading-relaxed resize-y"
              rows={3}
              autoFocus
            />
          ) : (
            <button
              type="button"
              id="becoming-direction"
              onClick={() => setIsEditing(true)}
              className="w-full px-4 py-3 bg-paper/50 border border-silver/20 rounded-md text-left cursor-pointer hover:border-pacific-blue/50 transition-colors min-h-[100px] leading-relaxed"
            >
              {direction ? (
                <p className="text-ink">{direction}</p>
              ) : (
                <p className="text-grape-soda/60 italic">Tap to write your becoming direction...</p>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
