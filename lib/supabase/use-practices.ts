"use client"
import { useEffect, useState, useRef } from "react"
import { createBrowserClient } from "./client"

export interface Practice { id: string; text: string; isPaused: boolean; completedDays: string[] }
export function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-")
}
const months = ["january","february","march","april","may","june","july","august","september","october","november","december"]
export function usePractices(year: number, month: string) {
  const number = months.indexOf(month)+1
  const [practices, setPractices] = useState<Practice[]>([])
  const [legacy, setLegacy] = useState<Practice[] | null>(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("Loading practices…")
  const owner = useRef<string | null>(null)
  const locked = useRef(false)
  const active = useRef(false)
  const retryAction = useRef<(() => Promise<void>) | null>(null)
  async function load(userId: string) {
    const client = createBrowserClient()
    const { data, error } = await client.from("practices").select("id,name,is_paused,practice_completions!practice_completions_practice_id_fkey(completed_date)").eq("user_id",userId).eq("year",year).eq("month",number).order("created_at")
    if (error) throw error
    if (active.current) setPractices((data ?? []).map(p => ({ id:p.id, text:p.name, isPaused:!!p.is_paused, completedDays:(p.practice_completions ?? []).map((c:{completed_date:string})=>c.completed_date) })))
  }
  useEffect(() => {
    let cancelled = false
    active.current = true
    async function start() {
      try {
        if (!number) throw Error("Invalid month")
        const { data:{user}, error } = await createBrowserClient().auth.getUser()
        if (error || !user) throw Error("Sign in required")
        if (cancelled) return
        owner.current = user.id
        await load(user.id)
        if (!cancelled) {
          setReady(true); setStatus("Ready")
          try {
            const raw = localStorage.getItem(`practices-${year}-${month}`) ?? (year === 2026 ? localStorage.getItem(`practices-${month}`) : null)
            const parsed = raw ? JSON.parse(raw) : null
            if (Array.isArray(parsed) && parsed.length && parsed.every(p => p && typeof p.id === "string" && typeof p.text === "string" && typeof p.isPaused === "boolean" && Array.isArray(p.completedDays) && p.completedDays.every((d: unknown) => typeof d === "string"))) setLegacy(parsed)
          } catch { /* Keep original backup untouched. */ }
        }
      } catch { if (!cancelled) setStatus("Could not load practices. Refresh to retry.") }
    }
    void start()
    return () => { cancelled=true; active.current=false; owner.current=null }
  },[year,month])
  async function run(action: (client: ReturnType<typeof createBrowserClient>, userId:string)=>PromiseLike<{error:unknown}>) {
    const userId=owner.current
    if (!userId || locked.current || retryAction.current) return
    locked.current=true
    setBusy(true); setStatus("Saving…")
    retryAction.current=async()=>{if(locked.current)return;retryAction.current=null;await run(action)}
    try {
      const client=createBrowserClient()
      const {data:{user}}=await client.auth.getUser()
      if(user?.id!==userId) throw Error("Account changed")
      const {error}=await action(client,userId)
      if(error) throw error
      retryAction.current=null
      await load(userId)
      if(active.current) setStatus("Saved")
    } catch { if(active.current) setStatus(retryAction.current ? "Not confirmed. Retry save." : "Saved, but refresh to reload.") }
    finally { locked.current=false; if(active.current) setBusy(false) }
  }
  useEffect(()=>{
    if(!busy&&!status.startsWith("Not confirmed"))return
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""}
    window.addEventListener("beforeunload",warn)
    return ()=>window.removeEventListener("beforeunload",warn)
  },[busy,status])
  return { practices, ready, busy:busy||status.startsWith("Not confirmed"), status, legacy, dismissLegacy: () => setLegacy(null), importLegacy: () => { if (!legacy) return; const items = legacy; return run(async (c) => { const result = await c.rpc("import_legacy_practices", { p_year:year,p_month:number,p_items:items }); if (!result.error && active.current) setLegacy(null); return result }) }, retry:()=>retryAction.current?.(),
    add:(name:string)=>{const id=crypto.randomUUID();return run((c,u)=>c.from("practices").upsert({id,user_id:u,year,month:number,name,is_paused:false},{onConflict:"id",ignoreDuplicates:true}))},
    remove:(id:string)=>run((c,u)=>c.from("practices").delete().eq("id",id).eq("user_id",u).eq("year",year).eq("month",number)),
    edit:(id:string,name:string)=>run((c,u)=>c.from("practices").update({name,updated_at:new Date().toISOString()}).eq("id",id).eq("user_id",u).eq("year",year).eq("month",number)),
    pause:(p:Practice)=>run((c,u)=>c.from("practices").update({is_paused:!p.isPaused}).eq("id",p.id).eq("user_id",u).eq("year",year).eq("month",number)),
    toggle:(p:Practice,date:Date)=>{const day=localDay(date);if(p.isPaused||date.getFullYear()!==year||date.getMonth()+1!==number)return;return run((c,u)=>p.completedDays.includes(day)?c.from("practice_completions").delete().eq("practice_id",p.id).eq("user_id",u).eq("completed_date",day):c.from("practice_completions").upsert({practice_id:p.id,user_id:u,completed_date:day},{onConflict:"practice_id,completed_date",ignoreDuplicates:true}))}
  }
}
