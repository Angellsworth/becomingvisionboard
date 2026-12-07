"use client"

import { useState } from "react"
import { useMonthlyText } from "@/lib/supabase/use-monthly-text"
import { ChevronDown, ChevronUp, Lightbulb } from "lucide-react"

type Reflection = { helped: string; resisted: string; adjust: string }

function decodeReflection(raw: string): Reflection {
  const empty = { helped: "", resisted: "", adjust: "" }
  if (!raw) return empty
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed) &&
        ["helped", "resisted", "adjust"].every(key => typeof parsed[key] === "string")) {
      return { helped: parsed.helped, resisted: parsed.resisted, adjust: parsed.adjust }
    }
  } catch { /* Preserve older plain-text reflections. */ }
  return { ...empty, helped: raw }
}

interface MonthlyReflectionProps {
  month: string
  year: number
}

export function MonthlyReflection({ month, year }: MonthlyReflectionProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { value, ready, status, dirty, change, legacy, importLegacy, dismissLegacy, retry } = useMonthlyText(year, month, "reflection")
  const reflections = decodeReflection(value)
  const setReflections = (next: Reflection) => change(JSON.stringify(next))

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="monthly-reflection-panel"
        className="w-full flex items-center justify-between p-6 bg-card/30 backdrop-blur-sm rounded-lg border border-bronze-brown/10 hover:border-branded-melon/30 transition-all"
      >
        <div className="flex items-center gap-3">
          <Lightbulb className="w-6 h-6 text-bronze-brown" />
          <h2 className="font-serif text-2xl font-light text-ink">Monthly Reflection</h2>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-bronze-brown" />
        ) : (
          <ChevronDown className="w-5 h-5 text-bronze-brown" />
        )}
      </button>

      {isOpen && (
        <div id="monthly-reflection-panel" className="mt-4 bg-card/50 backdrop-blur-sm rounded-lg p-4 sm:p-8 border border-bronze-brown/10 space-y-6">
          <p role="status" className="text-sm">{status} {dirty && (status.startsWith("Not saved") || status.startsWith("Recovered draft")) && <button type="button" onClick={retry} className="underline">Retry save</button>}</p>
          {legacy && <div className="text-sm"><p>Older reflections were found on this browser. Import only if they belong to you.</p><button type="button" onClick={importLegacy} className="underline mr-4">Import my reflections</button><button type="button" onClick={dismissLegacy} className="underline">Not now</button></div>}
          <fieldset disabled={!ready} className="space-y-6">
          <div>
            <label htmlFor="reflection-helped" className="block font-serif text-lg text-bronze-brown mb-2">What helped?</label>
            <textarea
              id="reflection-helped"
              value={reflections.helped}
              onChange={(e) => setReflections({ ...reflections, helped: e.target.value })}
              placeholder="The practices, patterns, or support that made a difference..."
              className="w-full px-4 py-3 bg-paper border border-bronze-brown/20 rounded-md focus:outline-none focus:ring-2 focus:ring-branded-melon/50 text-ink text-base leading-relaxed resize-y"
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="reflection-resisted" className="block font-serif text-lg text-bronze-brown mb-2">What resisted?</label>
            <textarea
              id="reflection-resisted"
              value={reflections.resisted}
              onChange={(e) => setReflections({ ...reflections, resisted: e.target.value })}
              placeholder="The challenges, obstacles, or patterns that came up..."
              className="w-full px-4 py-3 bg-paper border border-bronze-brown/20 rounded-md focus:outline-none focus:ring-2 focus:ring-branded-melon/50 text-ink text-base leading-relaxed resize-y"
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="reflection-adjust" className="block font-serif text-lg text-bronze-brown mb-2">What do I want to adjust?</label>
            <textarea
              id="reflection-adjust"
              value={reflections.adjust}
              onChange={(e) => setReflections({ ...reflections, adjust: e.target.value })}
              placeholder="Changes, experiments, or shifts to try..."
              className="w-full px-4 py-3 bg-paper border border-bronze-brown/20 rounded-md focus:outline-none focus:ring-2 focus:ring-branded-melon/50 text-ink text-base leading-relaxed resize-y"
              rows={3}
            />
          </div>
          </fieldset>
        </div>
      )}
    </div>
  )
}
