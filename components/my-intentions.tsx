"use client"
import {useEffect,useRef,useState} from "react"
import Link from "next/link"
import {createClient} from "@/lib/supabase/client"
import {useCalendar} from "./calendar-provider"
import {ConnectedIntentions,localDate,weekStart} from "./connected-intentions"
import {IntentionInvitations} from "./intention-invitations"
type Period="year"|"month"|"week"|"day"
type Item={id:string;title:string;period:Period;period_start:string;completed:boolean;parent_id:string|null}
type Direction={year:number;month:number;direction:string}
const months=["january","february","march","april","may","june","july","august","september","october","november","december"]
const colors={year:"#103B80",month:"#A60D45",week:"#006D73",day:"#FFBF00"}
const labels={year:"Annual",month:"Monthly",week:"Weekly",day:"Daily"}
function dateLabel(item:Item){const d=new Date(item.period_start+"T12:00:00");return item.period==="year"?String(d.getFullYear()):item.period==="month"?d.toLocaleDateString("en-US",{month:"long",year:"numeric"}):(item.period==="week"?"Week of ":"")+d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}
export function MyIntentions({compact=false}:{compact?:boolean}){
 const {year,today,selectYear}=useCalendar()
 const [items,setItems]=useState<Item[]>([]),[directions,setDirections]=useState<Direction[]>([]),[owner,setOwner]=useState(""),[status,setStatus]=useState(""),[ready,setReady]=useState(false),[attempt,setAttempt]=useState(0),[filter,setFilter]=useState<"all"|"open"|"done">("all"),[period,setPeriod]=useState<Period>("month"),[month,setMonth]=useState(today.getMonth()+1),[busy,setBusy]=useState(""),[edit,setEdit]=useState(""),[title,setTitle]=useState("")
 const generation=useRef(0),lock=useRef(false),account=useRef("")
 useEffect(()=>{
 const g=++generation.current,client=createClient()
 setReady(false);setItems([]);setDirections([]);setOwner("");setStatus("Opening your intentions…")
 async function load(){
 try{
 const {data:{user},error}=await client.auth.getUser()
 if(error||!user)throw Error("Sign in required")
 if(g!==generation.current)return
 account.current=user.id
 const all:Item[]=[],notes:Direction[]=[]
 for(let offset=0;;offset+=500){
 const {data,error}=await client.from("becoming_intentions").select("id,title,period,period_start,completed,parent_id").eq("user_id",user.id).order("period_start",{ascending:false}).order("id").range(offset,offset+499)
 if(error)throw error
 all.push(...(data as Item[]));if(data.length<500)break
 }
 for(let offset=0;;offset+=500){
 const {data,error}=await client.from("monthly_collages").select("year,month,direction").eq("user_id",user.id).order("year",{ascending:false}).order("month",{ascending:false}).range(offset,offset+499)
 if(error)throw error
 notes.push(...(data as Direction[]).filter(d=>typeof d.direction==="string"&&d.direction.trim()));if(data.length<500)break
 }
 if(g===generation.current){setOwner(user.id);setItems(all);setDirections(notes);setReady(true);setStatus("")}
 }catch{if(g===generation.current)setStatus("Could not load your intentions. Refresh to try again.")}
 }
 void load()
 const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"){account.current="";++generation.current;setItems([]);setDirections([]);setOwner("");setReady(false);setStatus("Sign in to see your intentions.")}else if(event==="SIGNED_IN"&&session&&session.user.id!==account.current){account.current=session.user.id;setAttempt(n=>n+1)}})
 return()=>{++generation.current;subscription.unsubscribe()}
 },[attempt])
 useEffect(()=>{const changed=()=>setAttempt(n=>n+1);window.addEventListener("becoming:intentions-changed",changed);return()=>window.removeEventListener("becoming:intentions-changed",changed)},[])
 async function update(item:Item,kind:"edit"|"toggle"){
 if(lock.current||!owner||!ready||(kind==="edit"&&!title.trim()))return
 lock.current=true;setBusy(item.id);setStatus("")
 const g=generation.current
 try{const client=createClient();const {data:{user}}=await client.auth.getUser();if(user?.id!==owner)throw Error("Account changed")
 const {data,error}=await client.from("becoming_intentions").update(kind==="edit"?{title:title.trim()}:{completed:!item.completed}).eq("user_id",owner).eq("id",item.id).select("id,title,period,period_start,completed,parent_id").single()
 if(error||!data)throw error??Error("Save not confirmed")
 if(g===generation.current){setItems(old=>old.map(i=>i.id===item.id?data as Item:i));setEdit("");setStatus("Saved.");window.dispatchEvent(new Event("becoming:library-changed"))}
 }catch{if(g===generation.current)setStatus("Could not save. Please try again.")}
 finally{lock.current=false;setBusy("")}
 }
 const visible=items.filter(i=>filter==="all"||(filter==="done"?i.completed:!i.completed))
 const start=period==="year"?year+"-01-01":period==="month"?year+"-"+String(month).padStart(2,"0")+"-01":period==="week"?weekStart(today):localDate(today)
 return <section className="rounded-2xl bg-[#FFFCF5] border border-[#D6C9B4] overflow-hidden">
 <header className="bg-[#103B80] text-[#F7EBD8] p-5 sm:p-8 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs tracking-widest uppercase text-[#FFBF00]">All the things you're making room for</p><h2 className="becoming-display italic text-4xl mt-2">My intentions</h2></div><Link href="/intentions#new-intention" className="becoming-button">+ New intention</Link></header>
 <div className="p-4 sm:p-6 space-y-5">
 {!compact&&<div id="new-intention" className="scroll-mt-24 space-y-3"><label className="block font-medium">When would you like to make room for it?<select value={period} onChange={e=>setPeriod(e.target.value as Period)} className="block min-h-12 w-full border rounded-lg p-2 bg-white mt-1"><option value="month">A month</option><option value="year">A year</option><option value="week">This week</option><option value="day">Today</option></select></label>{period==="month"&&<label className="block">Month in {year}<select value={month} onChange={e=>setMonth(Number(e.target.value))} className="block min-h-12 w-full border rounded-lg p-2 bg-white">{months.map((m,i)=><option key={m} value={i+1}>{m[0].toUpperCase()+m.slice(1)}</option>)}</select></label>}<ConnectedIntentions key={period+start} period={period} start={start}/></div>}
 <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="becoming-display text-3xl">{compact?"Your saved intentions":"Your library · all years"}</h3>{!compact&&<div className="flex flex-wrap gap-2">{(["all","open","done"] as const).map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f} className={"rounded-full min-h-11 px-4 "+(filter===f?"bg-[#006D73] text-white":"border border-[#D6C9B4]")}>{f==="all"?"All":f==="open"?"In progress":"Completed"}</button>)}</div>}</div>
 <p role="status" className="text-sm">{status}</p>{!ready&&<button onClick={()=>setAttempt(n=>n+1)} className="underline min-h-11">Refresh</button>}
 {ready&&(compact?visible.filter(i=>!i.completed).length===0:visible.length===0)&&<p className="italic">A little room for what comes next.</p>}
 {ready&&<div className="grid md:grid-cols-2 gap-3">{(compact?visible.filter(i=>!i.completed).slice(0,4):visible).map(i=><article key={i.id} className="border border-[#D6C9B4] rounded-xl overflow-hidden"><div className="px-4 py-2 text-xs uppercase tracking-widest" style={{background:colors[i.period],color:i.period==="day"?"#15233C":"#F7EBD8"}}>{labels[i.period]} · {dateLabel(i)}</div><div className="p-4 space-y-2">{edit===i.id&&!compact?<form onSubmit={e=>{e.preventDefault();void update(i,"edit")}}><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={300} required className="border rounded p-2 w-full"/><button disabled={!!busy} className="becoming-button mt-2">Save</button><button type="button" onClick={()=>setEdit("")} className="underline ml-3">Cancel</button></form>:<label className="flex gap-3 items-start"><input type="checkbox" checked={i.completed} disabled={!!busy} onChange={()=>void update(i,"toggle")} className="h-5 w-5 mt-1 accent-[#006D73]"/><span className={i.completed?"line-through":"font-medium"}>{i.title}</span></label>}{i.parent_id&&<p className="text-xs">Part of: {items.find(p=>p.id===i.parent_id)?.title??"A bigger intention"}</p>}{!compact&&<><button disabled={!!busy} onClick={()=>{setEdit(i.id);setTitle(i.title)}} className="underline min-h-11 text-sm">Edit intention</button><IntentionInvitations id={i.id} owner={owner}/></>}</div></article>)}</div>}
 {compact?<Link href="/intentions" className="inline-block underline text-[#103B80] min-h-11">See all intentions and monthly directions →</Link>:ready&&<section className="space-y-3"><h3 className="becoming-display text-3xl">My monthly directions</h3><p className="text-sm">Your earlier “This month I am becoming…” writing lives here too. It remains separate and private.</p>{directions.length===0&&<p className="italic">No saved monthly directions yet.</p>}{directions.map(d=><article key={d.year+"-"+d.month} className="border rounded-xl p-4 bg-[#F7EBD8]"><p className="text-xs uppercase tracking-widest">{months[d.month-1]} · {d.year}</p><p className="whitespace-pre-wrap mt-2">{d.direction}</p><Link href={"/months/"+months[d.month-1]} onClick={()=>selectYear(d.year)} className="underline text-sm">Open monthly chapter</Link></article>)}</section>}
 </div></section>
}
