"use client"
import {useEffect,useRef,useState} from "react"
import {createClient} from "@/lib/supabase/client"
import {localDate,type BudgetDay,type TimedCommitment} from "@/lib/life-capacity"
type Night={night_ending:string;budget_minutes:number;actual_minutes:number}
type Period="week"|"month"|"year"
const duration=(m:number)=>Math.floor(Math.abs(m)/60)+"h "+Math.abs(m)%60+"m"
const delta=(m:number)=>m===0?"On plan":duration(m)+(m<0?" below plan":" above plan")
function plannedSleep(entries:TimedCommitment[],date:string,week:BudgetDay[]|null){
 const morning=new Date(date+"T12:00:00"),prior=new Date(morning);prior.setDate(prior.getDate()-1)
 const occupied=new Uint8Array(1440)
 // Attribute overnight sleep to its ending morning; same-day sleep is attributed to its own date.
 for(const e of entries){if(e.category!=="sleep")continue
 const overnight=e.end_minute<e.start_minute,origin=overnight?prior:morning
 if(!e.weekdays.includes((origin.getDay()+6)%7)||e.effective_from>localDate(origin))continue
 const start=overnight?e.start_minute-1440:e.start_minute,end=e.end_minute
 // Night-relative intervals can span two civil days; merge separately below.
 if(!overnight)for(let m=start;m<end;m++)occupied[m]=1
 }
 const evening=new Uint8Array(1440)
 for(const e of entries){if(e.category!=="sleep"||e.end_minute>=e.start_minute||!e.weekdays.includes((prior.getDay()+6)%7)||e.effective_from>localDate(prior))continue
 for(let m=e.start_minute;m<1440;m++)evening[m]=1
 for(let m=0;m<e.end_minute;m++)occupied[m]=1
 }
 const timed=occupied.reduce((a,v)=>a+v,0)+evening.reduce((a,v)=>a+v,0)
 const estimate=week?.[(morning.getDay()+6)%7]?.sleep??0
 return Math.min(1440,Math.max(timed,estimate))
}
export function SleepAccounting(){
 const [today,setToday]=useState(""),[date,setDate]=useState(""),[owner,setOwner]=useState(""),[rows,setRows]=useState<Night[]>([]),[entries,setEntries]=useState<TimedCommitment[]>([]),[week,setWeek]=useState<BudgetDay[]|null>(null)
 const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState("Opening your sleep rhythm…"),[reload,setReload]=useState(0),[period,setPeriod]=useState<Period>("week")
 const [budget,setBudget]=useState(""),[actual,setActual]=useState("")
 const generation=useRef(0),account=useRef(""),lock=useRef(false)
 useEffect(()=>{const client=createClient(),g=++generation.current,now=localDate(new Date());setToday(now);setDate(now);setReady(false);setOwner("");setRows([]);setEntries([]);setWeek(null);setBudget("");setActual("");setStatus("Opening your sleep rhythm…")
 async function load(){try{const {data:{user},error}=await client.auth.getUser();if(error||!user)throw Error();if(g!==generation.current)return;account.current=user.id
 const [rhythm,calendar,first]=await Promise.all([client.from("becoming_weekly_rhythm").select("week").eq("user_id",user.id).maybeSingle(),client.from("becoming_commitments").select("id,title,category,weekdays,start_minute,end_minute,effective_from,fixed").eq("user_id",user.id).eq("category","sleep"),client.from("becoming_sleep_log").select("night_ending,budget_minutes,actual_minutes").eq("user_id",user.id).order("night_ending",{ascending:false}).range(0,499)])
 if(first.error)throw first.error;const all=(first.data??[]) as Night[];let count=all.length;while(count>0&&count%500===0){const page=await client.from("becoming_sleep_log").select("night_ending,budget_minutes,actual_minutes").eq("user_id",user.id).order("night_ending",{ascending:false}).range(count,count+499);if(page.error)throw page.error;all.push(...(page.data as Night[]));if(page.data.length<500)break;count=all.length}
 if(g!==generation.current)return;setOwner(user.id);setRows(all);setEntries(calendar.error?[]:calendar.data as TimedCommitment[]);setWeek(rhythm.error?null:rhythm.data?.week as BudgetDay[]??null);setReady(true);setStatus(calendar.error||rhythm.error?"Some plan information is unavailable. Enter your intended sleep duration manually.":"")
 }catch{if(g===generation.current)setStatus("Sleep records are unavailable. Apply migration 011, then retry.")}}
 void load();const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(session&&session.user.id!==account.current)){++generation.current;account.current=session?.user.id??"";setReady(false);setOwner("");setRows([]);setEntries([]);setWeek(null);setBudget("");setActual("");if(session)setReload(n=>n+1);else setStatus("Sign in to see your sleep rhythm.")}});return()=>{++generation.current;subscription.unsubscribe()}
 },[reload])
 const existing=rows.find(r=>r.night_ending===date)
 useEffect(()=>{if(!ready||!date)return;const saved=rows.find(r=>r.night_ending===date);const suggested=plannedSleep(entries,date,week);setBudget(saved?String(saved.budget_minutes):date===today&&suggested>0?String(suggested):"");setActual(saved?String(saved.actual_minutes):"")},[ready,date,today,rows,entries,week])
 const valid=(v:string)=>v.trim()!==""&&Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=1440
 async function save(){if(!ready||lock.current||!valid(budget)||!valid(actual)||!date||date>today)return;lock.current=true;setBusy(true);setStatus("Saving your night…");const g=generation.current;try{const client=createClient();const {data:{user}}=await client.auth.getUser();if(user?.id!==owner)throw Error();const query=existing?client.from("becoming_sleep_log").update({actual_minutes:Number(actual)}).eq("user_id",owner).eq("night_ending",date):client.from("becoming_sleep_log").insert({user_id:owner,night_ending:date,budget_minutes:Number(budget),actual_minutes:Number(actual)});const {data,error}=await query.select("night_ending,budget_minutes,actual_minutes").single();if(error)throw error;if(g!==generation.current)return;setRows(old=>[data as Night,...old.filter(r=>r.night_ending!==date)]);setStatus("Your night is recorded.")}catch{if(g===generation.current)setStatus("Could not save. Your entries remain in the form. Retry, or reload if this night was saved on another device.")}finally{lock.current=false;setBusy(false)}}
 const anchor=date?new Date(date+"T12:00:00"):null
 const monday=anchor?new Date(anchor):null;if(monday)monday.setDate(monday.getDate()-((monday.getDay()+6)%7))
 const start=anchor&&monday?period==="week"?localDate(monday):period==="month"?date.slice(0,7)+"-01":date.slice(0,4)+"-01-01":""
 const end=anchor&&monday?(()=>{const d=new Date(monday);if(period==="week")d.setDate(d.getDate()+7);else if(period==="month")d.setFullYear(anchor.getFullYear(),anchor.getMonth()+1,1);else d.setFullYear(anchor.getFullYear()+1,0,1);return localDate(d)})():""
 const subset=rows.filter(r=>r.night_ending>=start&&r.night_ending<end).sort((a,b)=>b.night_ending.localeCompare(a.night_ending))
 const planned=subset.reduce((n,r)=>n+r.budget_minutes,0),lived=subset.reduce((n,r)=>n+r.actual_minutes,0)
 return <section className="rounded-[2rem] overflow-hidden border border-[#D6C9B4] bg-[#FFFCF5] text-[#15233C]">
 <header className="bg-[#103B80] text-[#F7EBD8] p-6 sm:p-8 space-y-2"><p className="text-xs uppercase tracking-widest text-[#FFBF00]">A little morning check-in</p><h2 className="becoming-display italic text-4xl">How did you sleep?</h2><p>Notice the difference between the rest you made room for and the rest you actually got.</p></header>
 <div className="p-4 sm:p-6 space-y-4"><p role="status" className="text-sm">{status}</p>{!ready?<button type="button" className="becoming-button" onClick={()=>setReload(n=>n+1)}>Retry loading</button>:<><fieldset disabled={busy} className="space-y-3"><label className="block text-sm">Night ending on<input type="date" max={today} value={date} onChange={e=>setDate(e.target.value)} className="block min-h-12 w-full rounded-lg border p-2"/></label><div className="grid grid-cols-2 gap-3">{([{label:"Budgeted sleep",value:budget,set:setBudget,disabled:!!existing},{label:"Actual sleep",value:actual,set:setActual,disabled:false}]).map(f=><div key={f.label} className="rounded-xl bg-[#F7EBD8] p-3"><label className="block text-sm">{f.label}<input type="number" min={0} max={1440} step={1} value={f.value} disabled={f.disabled} onChange={e=>f.set(e.target.value)} placeholder="Minutes" className="block w-full min-h-11 rounded-lg border p-2 bg-white mt-1"/></label><p className="text-sm mt-1">{valid(f.value)?duration(Number(f.value)):"Not entered"}</p></div>)}</div><p className="text-xs">{existing?"Your original recorded budget is preserved; you can update actual sleep.":date===today?"Today's suggested budget comes from your current rhythm. Confirm or correct it before recording.":"For an earlier night, enter the budget you intended at the time. We won't reconstruct history from today's schedule."}</p><button type="button" className="underline min-h-11" disabled={!valid(budget)} onClick={()=>setActual(budget)}>As planned</button>{valid(budget)&&valid(actual)&&<p className="text-sm font-medium">{delta(Number(actual)-Number(budget))}</p>}<button type="button" className="becoming-button disabled:opacity-50" disabled={!valid(budget)||!valid(actual)||!date||date>today} onClick={()=>void save()}>{busy?"Saving…":existing?"Update actual sleep":"Record my night"}</button></fieldset>
 <div className="border-t border-[#D6C9B4] pt-4 space-y-3"><h3 className="becoming-display italic text-3xl">My sleep rhythm.</h3><div className="flex gap-2 flex-wrap">{(["week","month","year"] as const).map(p=><button key={p} type="button" aria-pressed={period===p} className={"rounded-full min-h-11 px-4 text-sm "+(period===p?"bg-[#006D73] text-white":"border")} onClick={()=>setPeriod(p)}>{p[0].toUpperCase()+p.slice(1)}</button>)}</div><p className="text-xs">Period containing the selected night · {start} · {subset.length} recorded nights only</p><div className="grid grid-cols-3 gap-2 text-sm"><div>Budgeted<p className="font-semibold">{duration(planned)}</p></div><div>Actual<p className="font-semibold">{duration(lived)}</p></div><div>Difference<p className="font-semibold">{delta(lived-planned)}</p></div></div>{subset.length===0?<p className="text-sm">No nights recorded for this period.</p>:subset.slice(0,14).map(n=><button key={n.night_ending} type="button" disabled={busy} onClick={()=>setDate(n.night_ending)} className="block text-left w-full border-b py-2 text-sm"><span className="font-medium">{n.night_ending}</span><span className="block">{duration(n.budget_minutes)} budgeted · {duration(n.actual_minutes)} actual · {delta(n.actual_minutes-n.budget_minutes)}</span></button>)}{subset.length>14&&<p className="text-xs">Showing the latest 14 nights; totals include all recorded nights in this period. Select any date above to edit it.</p>}<p className="text-xs">Unrecorded nights are not assumed to be zero or completed. This compares your personal plan, not clinical sleep debt. Estimates use local wall-clock durations.</p></div></>}</div></section>
}
