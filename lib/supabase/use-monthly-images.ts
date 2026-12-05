"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import { createBrowserClient } from "./client"

const months = ["january","february","march","april","may","june","july","august","september","october","november","december"]
const pending = new Map<string, Promise<void>>()

export function useMonthlyImages<T>(year: number, month: string) {
  const number = months.indexOf(month.toLowerCase()) + 1
  const [images, setImages] = useState<T[] | null>(null)
  const [status, setStatus] = useState("Loading your monthly vision…")
  const [dirty, setDirty] = useState(false)
  const [legacy, setLegacy] = useState<T[] | null>(null)
  const owner = useRef<string | null>(null)
  const current = useRef<T[] | null>(null)
  const confirmed = useRef<T[] | null>(null)
  const revision = useRef(0)
  useEffect(() => {
    let active = true
    async function load() {
      try {
        if (!number) throw new Error("Invalid month")
        const client = createBrowserClient()
        const { data: { user }, error: authError } = await client.auth.getUser()
        if (authError || !user) throw new Error("Sign in required")
        await pending.get(user.id + ":" + year + ":" + number)
        const { data, error } = await client.from("monthly_collages").select("images").eq("user_id", user.id).eq("year", year).eq("month", number).maybeSingle()
        if (error) throw error
        if (!active) return
        owner.current = user.id
        current.current = Array.isArray(data?.images) ? (data?.images ?? []) as T[] : []
        confirmed.current = current.current
        setImages(current.current)
        setStatus("Ready")
        try {
          const raw = localStorage.getItem(`collage-${year}-${month}`) ?? (year === 2026 ? localStorage.getItem(`collage-${month}`) : null)
          const parsed = raw ? JSON.parse(raw) : null
          if (Array.isArray(parsed) && parsed.length && !data?.images?.length) setLegacy(parsed)
        } catch { /* Keep legacy data untouched. */ }
      } catch { if (active) setStatus("Could not load your monthly vision. Refresh to retry.") }
    }
    void load()
    return () => { active = false; owner.current = null }
  }, [year, month, number])
  const save = useCallback((value: T[]) => {
    const userId = owner.current
    if (!userId) return
    const key = userId + ":" + year + ":" + number
    const version = ++revision.current
    setDirty(true)
    setStatus("Saving…")
    const task = (pending.get(key) ?? Promise.resolve()).then(async () => {
      try {
        const client = createBrowserClient()
        const { data: { user } } = await client.auth.getUser()
        if (user?.id !== userId) throw new Error("Account changed")
        if(confirmed.current===null) throw Error("Missing saved baseline")
        const {data:accepted,error}=await client.rpc("save_monthly_images_checked",{p_year:year,p_month:number,p_base:confirmed.current,p_next:value})
        if(error)throw error
        if(accepted!==true){
          if(revision.current===version)setStatus("Conflict: a newer saved board exists. Your changes are not saved. Refresh and review your recovered draft.")
          return
        }
        confirmed.current=value
        if (revision.current === version) { setDirty(false); setStatus("Saved") }
      } catch { if (revision.current === version) setStatus("Not saved. Retry before leaving.") }
    })
    pending.set(key, task)
    void task.finally(() => { if (pending.get(key) === task) pending.delete(key) })
  }, [year, number])
  const change = useCallback((update: (previous: T[]) => T[]) => {
    if (!owner.current || !current.current) return
    const value = update(current.current)
    current.current = value
    setImages(value)
    save(value)
  }, [save])
  useEffect(()=>{
    if(!dirty || !status.startsWith("Not saved"))return
    const reconnect=()=>{if(current.current)save(current.current)}
    window.addEventListener("online",reconnect)
    return ()=>window.removeEventListener("online",reconnect)
  },[dirty,status,save])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])
  return { ownerId: owner.current, images, status, dirty, change, legacy, dismissLegacy: () => setLegacy(null), importLegacy: () => { if (legacy && current.current?.length === 0) { change(() => legacy); setLegacy(null) } }, retry: () => { if (current.current) save(current.current) } }
}
