"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { createBrowserClient } from "./client"

type Board<T> = { images: T[]; theme: string }
export function useAnnualBoard<T>(year: number) {
  const [board, setBoard] = useState<Board<T> | null>(null)
  const [status, setStatus] = useState("Loading your vision board…")
  const [dirty, setDirty] = useState(false)
  const owner = useRef<string | null>(null)
  const current = useRef<Board<T> | null>(null)
  const revision = useRef(0)
  const queue = useRef<Promise<void>>(Promise.resolve())
  useEffect(() => {
    let active = true
    const client = createBrowserClient()
    async function load() {
      try {
        const { data: { user }, error: authError } = await client.auth.getUser()
        if (authError || !user) throw new Error("Please sign in again.")
        const { data, error } = await client.from("annual_collages").select("theme,images").eq("user_id", user.id).eq("year", year).maybeSingle()
        if (error) throw error
        if (!active) return
        owner.current = user.id
        const value = { theme: data?.theme ?? "Transformation", images: (data?.images ?? []) as T[] }
        current.current = value
        setBoard(value)
        setStatus("Ready")
      } catch {
        if (active) setStatus("Could not load your board. Refresh to retry.")
      }
    }
    void load()
    return () => { active = false; owner.current = null }
  }, [year])
  const save = useCallback((value: Board<T>) => {
    const userId = owner.current
    if (!userId) return
    const version = ++revision.current
    setDirty(true)
    setStatus("Saving…")
    queue.current = queue.current.then(async () => {
      try {
        const client = createBrowserClient()
        const { data: { user } } = await client.auth.getUser()
        if (user?.id !== userId) throw new Error("Account changed")
        const { error } = await client.from("annual_collages").upsert({ user_id: userId, year, theme: value.theme, images: value.images, updated_at: new Date().toISOString() }, { onConflict: "user_id,year" })
        if (error) throw error
        if (revision.current === version) { setDirty(false); setStatus("Saved") }
      } catch {
        if (revision.current === version) setStatus("Not saved. Retry before leaving.")
      }
    })
  }, [year])
  const change = useCallback((update: (previous: Board<T>) => Board<T>) => {
    if (!current.current || !owner.current) return
    const value = update(current.current)
    current.current = value
    setBoard(value)
    save(value)
  }, [save])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])
  return { ownerId: owner.current, board, status, dirty, change, retry: () => { if (current.current) save(current.current) } }
}
