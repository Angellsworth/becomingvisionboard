"use client"
import {IntentionInvitations} from "./intention-invitations"
import {useEffect,useState} from "react"
import {createClient} from "@/lib/supabase/client"
type Period="year"|"month"|"week"|"day"
type Intention={id:string;period:Period;period_start:string;title:string;parent_id:string|null;completed:boolean}
const labels={year:"Imagine your life.",month:"Give it direction.",week:"Make room for it.",day:"Live a little of it."}
const colors={year:"#103B80",month:"#A60D45",week:"#006D73",day:"#FFBF00"}
const hints={year:"What would you love your life to include?",month:"What would bring you a little closer?",week:"What could you make time for?",day:"One small thing you can do today."}
export function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
export function weekStart(d:Date){const w=new Date(d.getFullYear(),d.getMonth(),d.getDate());w.setDate(w.getDate()-(w.getDay()+6)%7);return localDate(w)}
function endOfWeek(s:string){const d=new Date(s+"T12:00:00");d.setDate(d.getDate()+6);return localDate(d)}
function eligible(p:Intention,period:Period,start:string){
 const end=period==="week"?endOfWeek(start):start
 if(period==="year")return false
 if(p.period==="year")return p.period_start.slice(0,4)>=start.slice(0,4)&&p.period_start.slice(0,4)<=end.slice(0,4)
 if(p.period==="month"&&(period==="day"||period==="week"))return p.period_start.slice(0,7)>=start.slice(0,7)&&p.period_start.slice(0,7)<=end.slice(0,7)
 return period==="day"&&p.period==="week"&&start>=p.period_start&&start<=endOfWeek(p.period_start)
}
export function ConnectedIntentions({period,start}:{period:Period;start:string}){
 const [items,setItems]=useState<Intention[]>([]),[owner,setOwner]=useState(""),[ready,setReady]=useState(false),[status,setStatus]=useState(""),[busy,setBusy]=useState(false),[title,setTitle]=useState(""),[parent,setParent]=useState(""),[linkId,setLinkId]=useState<string|null>(null),[edit,setEdit]=useState<string|null>(null),[attempt,setAttempt]=useState(0)
 useEffect(()=>{
 let active=true
 const client=createClient()
 async function load(){
 try{
 const {data:{user},error}=await client.auth.getUser()
 if(error||!user)throw Error("Sign in required")
 const y=Number(start.slice(0,4))
 const {data,error:err}=await client.from("becoming_intentions").select("id,period,period_start,title,parent_id,completed").eq("user_id",user.id).gte("period_start",String(y-1)+"-01-01").lte("period_start",String(y+1)+"-12-31").order("created_at").limit(1000)
 if(err)throw err
 if(active){setOwner(user.id);setItems(data as Intention[]);setReady(true);setStatus(data.length===1000?"Showing the first 1,000 intentions in this date range.":"")}
 }catch{if(active){setReady(false);setStatus("Intentions are not available yet. Your existing vision board is unchanged.")}}
 }
 void load()
 const {data:{subscription}}=client.auth.onAuthStateChange((event)=>{if(event==="SIGNED_OUT"){setOwner("");setReady(false);setItems([]);setTitle("");setParent("");setEdit(null);setLinkId(null)}})
 return()=>{active=false;subscription.unsubscribe()}
 },[start,attempt])
 useEffect(()=>{const changed=()=>setAttempt(n=>n+1);window.addEventListener("becoming:library-changed",changed);return()=>window.removeEventListener("becoming:library-changed",changed)},[])
 const rows=items.filter(i=>i.period===period&&i.period_start===start)
 const parents=items.filter(i=>eligible(i,period,start))
 async function mutate(action:"save"|"toggle"|"delete"|"link",item?:Intention){
 if(!ready||busy||!owner)return
 if(action==="save"&&!title.trim())return
 setBusy(true);setStatus("")
 try{
 const client=createClient()
 const {data:{user},error:authError}=await client.auth.getUser()
 if(authError||user?.id!==owner)throw Error("Account changed")
 if(action==="delete"&&item){
 const {data,error}=await client.from("becoming_intentions").delete().eq("user_id",owner).eq("id",item.id).select("id").single()
 if(error||!data)throw error??Error("Delete not confirmed")
 setItems(prev=>prev.filter(i=>i.id!==item.id))
 }else{
 const patch=action==="toggle"?{completed:!item!.completed}:action==="link"?{parent_id:parent||null}:{title:title.trim()}
 const id=action==="toggle"||action==="link"?item!.id:edit
 const query=id?client.from("becoming_intentions").update(patch).eq("user_id",owner).eq("id",id):client.from("becoming_intentions").insert({...patch,user_id:owner,period,period_start:start})
 const {data,error}=await query.select("id,period,period_start,title,parent_id,completed").single()
 if(error||!data)throw error??Error("Save not confirmed")
 const row=data as Intention
 setItems(prev=>prev.some(i=>i.id===row.id)?prev.map(i=>i.id===row.id?row:i):[...prev,row])
 if(action==="link"){setLinkId(null);setParent("")}
 if(action==="save"){setTitle("");setParent("");setEdit(null)}
 }
 setStatus(action==="save"?"Saved to My Intentions.":"Saved.");window.dispatchEvent(new Event("becoming:intentions-changed"))
 }catch{setStatus(action==="delete"?"Couldn't remove this intention. Unlink any smaller intentions first.":"Couldn't save. Your entry is still here; please try again.")}finally{setBusy(false)}
 }
 return <section className="rounded-2xl overflow-hidden border border-[#D6C9B4] bg-[#FFFCF5] shadow-sm">
 <header className="p-5 sm:p-7" style={{background:colors[period],color:period==="day"?"#15233C":"#F7EBD8"}}>
 <p className="uppercase tracking-widest text-xs font-semibold">{period==="day"?"Today":period==="week"?"This week":period==="month"?"This chapter":"Your year"} · {start}</p><h2 className="becoming-display italic text-3xl sm:text-4xl mt-2">{labels[period]}</h2><p className="mt-2">{hints[period]}</p>
 </header>
 <div className="p-4 sm:p-6 space-y-4 text-[#15233C]">
 {!ready?<div role="status"><p>{status||"Opening your intentions…"}</p>{status&&<button type="button" className="underline min-h-11" onClick={()=>setAttempt(a=>a+1)}>Try again</button>}</div>:<>
 {rows.length===0&&<p className="font-serif italic text-xl">Begin anywhere. Even a little thing counts.</p>}
 {rows.map(i=><div key={i.id} className="rounded-xl border border-[#D6C9B4] p-3 space-y-2">
 <label className="flex items-start gap-3 min-h-11"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#006D73]" checked={i.completed} disabled={busy} onChange={()=>void mutate("toggle",i)}/><span className={i.completed?"line-through opacity-70":""}>{i.title}</span></label>
 {i.parent_id&&<p className="text-xs text-[#006D73]">Part of: {items.find(p=>p.id===i.parent_id)?.title??"A broader intention"}</p>}
 <p className="text-xs text-[#103B80]">Your intention · only shared by invitation</p>
 <div className="flex flex-wrap gap-x-4 text-sm"><button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{setEdit(i.id);setTitle(i.title);setLinkId(null);setParent("")}}>Edit intention</button>{period!=="year"&&<button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{setLinkId(linkId===i.id?null:i.id);setParent(i.parent_id??"")}}>{i.parent_id?"Change connection":"Connect to a bigger dream"}</button>}<button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{if(window.confirm("Remove this intention?"))void mutate("delete",i)}}>Remove</button></div>
 {linkId===i.id&&<div className="rounded-lg bg-[#F7EBD8] p-3 space-y-2"><p className="font-medium text-sm">Is this part of another intention?</p><p className="text-xs">This connects your own intentions. It does not invite anyone.</p><label className="block text-sm">Choose a bigger intention<select className="block w-full min-h-12 rounded-lg border border-[#9C8B72] bg-white p-2 mt-1" value={parent} disabled={busy} onChange={e=>setParent(e.target.value)}><option value="">Keep it independent</option>{parents.map(p=><option key={p.id} value={p.id}>{p.period} · {p.title}</option>)}{i.parent_id&&!parents.some(p=>p.id===i.parent_id)&&<option value={i.parent_id}>Keep current connection</option>}</select></label><div className="flex flex-wrap gap-3"><button type="button" className="becoming-button disabled:opacity-50" disabled={busy} onClick={()=>void mutate("link",i)}>Save connection</button><button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{setLinkId(null);setParent("")}}>Cancel</button></div></div>}
 <IntentionInvitations id={i.id} owner={owner}/>
 </div>)}
 <form className="space-y-3" onSubmit={e=>{e.preventDefault();void mutate("save")}}>
 <label className="block font-medium">{edit?"Edit your intention":"Add an intention"}<input value={title} maxLength={300} required disabled={busy} onChange={e=>setTitle(e.target.value)} className="block w-full min-h-12 rounded-lg border border-[#9C8B72] p-3 mt-1 bg-white text-base" placeholder={hints[period]}/></label>
 <p className="text-xs text-[#103B80]">Start with what matters to you. You can connect it to a bigger dream after saving.</p>
 <div className="flex flex-wrap gap-3"><button className="becoming-button disabled:opacity-50" disabled={busy||!title.trim()}>{busy?"Saving…":edit?"Save intention":"Add intention"}</button>{edit&&<button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{setEdit(null);setTitle("")}}>Cancel</button>}</div>
 </form><p role="status" className="text-sm">{status}</p><p className="text-xs">Private by default. No pressure, no streaks. <a href="/intentions" className="underline">Find all my intentions</a></p></>}
 </div></section>
}
