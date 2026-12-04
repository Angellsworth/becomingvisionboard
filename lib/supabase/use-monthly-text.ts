"use client"
import { useEffect, useRef, useState, useCallback } from "react"
import { createBrowserClient } from "./client"

const months = ["january","february","march","april","may","june","july","august","september","october","november","december"]
const pending = new Map<string, Promise<boolean>>()

export function useMonthlyText(year: number, month: string, field: "direction" | "reflection") {
  const number = months.indexOf(month.toLowerCase()) + 1
  const [value, setValue] = useState("")
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("Loading…")
  const [dirty, setDirty] = useState(false)
  const [legacy, setLegacy] = useState<string | null>(null)
  const owner = useRef<string | null>(null)
  const current = useRef("")
  const revision = useRef(0)
  const mounted = useRef(false)
  useEffect(() => {
    let active = true
    mounted.current = true
    async function load() {
      try {
        if (!number) throw new Error("Invalid month")
        const client = createBrowserClient()
        const { data: { user }, error: authError } = await client.auth.getUser()
        if (authError || !user) throw new Error("Sign in required")
        await pending.get(user.id + ":" + year + ":" + number + ":" + field)
        const { data, error } = await client.from("monthly_collages").select(field).eq("user_id", user.id).eq("year", year).eq("month", number).maybeSingle()
        if (error) throw error
        if (!active) return
        owner.current = user.id
        const saved = (data as Record<string, unknown> | null)?.[field]
        current.current = typeof saved === "string" ? saved : ""
        setValue(current.current)
        setReady(true)
        setStatus("Ready")
        try {
          const old = localStorage.getItem(`${field}-${year}-${month}`) ?? (year === 2026 ? localStorage.getItem(`${field}-${month}`) : null)
          if (saved == null && old) setLegacy(old)
        } catch { /* Browser storage may be unavailable. */ }
      } catch { if (active) setStatus("Could not load. Refresh to retry.") }
    }
    void load()
    return () => { active = false; mounted.current = false; owner.current = null }
  }, [year, month, number, field])
  const save = useCallback((next: string) => {
    const userId = owner.current
    if (!userId) return
    const key = userId + ":" + year + ":" + number + ":" + field
    const version = ++revision.current
    setDirty(true)
    setStatus("Saving…")
    const task = (pending.get(key) ?? Promise.resolve(true)).then(async () => {
      try {
        const client = createBrowserClient()
        const { data: { user } } = await client.auth.getUser()
        if (user?.id !== userId) throw new Error("Account changed")
        // Only update the requested field; never replace images or other text.
        const { error } = await client.from("monthly_collages").upsert({ user_id: userId, year, month: number, [field]: next, updated_at: new Date().toISOString() }, { onConflict: "user_id,year,month", defaultToNull: false })
        if (error) throw error
        if (mounted.current && revision.current === version) { setDirty(false); setStatus("Saved") }
        return true
      } catch {
        if (mounted.current && revision.current === version) setStatus("Not saved. Retry before leaving.")
        return false
      }
    })
    pending.set(key, task)
    void task.finally(() => { if (pending.get(key) === task) pending.delete(key) })
  }, [year, number, field])
  const change = useCallback((next: string) => {
    if (!owner.current) return
    current.current = next
    setValue(next)
    setLegacy(null)
    save(next)
  }, [save])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])
  return { value, ready, status, dirty, change, legacy, dismissLegacy: () => setLegacy(null), importLegacy: () => { if (legacy && current.current === "") change(legacy) }, retry: () => save(current.current) }
}
