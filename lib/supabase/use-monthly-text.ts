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
  const confirmed = useRef<string|null>(null)
  const revision = useRef(0)
  const mounted = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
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
        confirmed.current = typeof saved === "string" ? saved : null
        current.current = typeof saved === "string" ? saved : ""
        setValue(current.current)
        setReady(true)
        setStatus("Ready")
        try {
          const raw=localStorage.getItem("becoming-text:"+user.id+":"+year+":"+number+":"+field)
          if(raw){
            const draft=JSON.parse(raw)
            if(typeof draft.next==="string" && draft.next!==current.current){
              if(window.confirm("Recover your unsaved "+field+"? Review it before retrying.")){
                current.current=draft.next
                confirmed.current=draft.base
                setValue(draft.next);setDirty(true);setStatus("Recovered draft. Retry save when ready.")
              }
            } else localStorage.removeItem("becoming-text:"+user.id+":"+year+":"+number+":"+field)
          }
        } catch {setStatus("Local draft recovery unavailable.")}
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
    if (timer.current !== null) { clearTimeout(timer.current); timer.current = null }
    const userId = owner.current
    if (!userId) return
    const key = userId + ":" + year + ":" + number + ":" + field
    const version = ++revision.current
    setDirty(true)
    setStatus("Saving…")
    try {localStorage.setItem("becoming-text:"+key,JSON.stringify({base:confirmed.current,next}))} catch {setStatus("Saving… local backup unavailable.")}
    const task = (pending.get(key) ?? Promise.resolve(true)).then(async () => {
      try {
        const client = createBrowserClient()
        const { data: { user } } = await client.auth.getUser()
        if (user?.id !== userId) throw new Error("Account changed")
        // Only update the requested field; never replace images or other text.
        const {data:accepted,error}=await client.rpc("save_monthly_text_checked",{p_year:year,p_month:number,p_field:field,p_base:confirmed.current,p_next:next})
        if(error)throw error
        if(accepted!==true){
          if(mounted.current&&revision.current===version)setStatus("Conflict: newer writing exists. Copy your draft before refreshing; it has not replaced saved writing.")
          return false
        }
        confirmed.current=next
        try {
          if(revision.current===version)localStorage.removeItem("becoming-text:"+key)
          else localStorage.setItem("becoming-text:"+key,JSON.stringify({base:next,next:current.current}))
        } catch { /* Database save succeeded. */ }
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
    const key = owner.current + ":" + year + ":" + number + ":" + field
    ++revision.current
    setDirty(true)
    setStatus("Saving…")
    try { localStorage.setItem("becoming-text:"+key, JSON.stringify({base:confirmed.current,next})) } catch { setStatus("Saving… local backup unavailable.") }
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = setTimeout(() => save(current.current), 600)
  }, [save, year, number, field])
  useEffect(() => {
    return () => {
      if (timer.current !== null) { clearTimeout(timer.current); timer.current = null }
    }
  }, [save])
  useEffect(()=>{
    if(!dirty||!status.startsWith("Not saved"))return
    const reconnect=()=>save(current.current)
    window.addEventListener("online",reconnect)
    return ()=>window.removeEventListener("online",reconnect)
  },[dirty,status,save])
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = "" }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])
  return { value, ready, status, dirty, change, legacy, dismissLegacy: () => setLegacy(null), importLegacy: () => { if (legacy && current.current === "") change(legacy) }, retry: () => save(current.current) }
}
