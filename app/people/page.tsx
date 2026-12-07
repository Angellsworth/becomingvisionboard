"use client"
import {useEffect,useRef,useState} from "react"
import Link from "next/link"
import {Users,Heart} from "lucide-react"
import {Navigation} from "@/components/navigation"
import {StudioFooter} from "@/components/studio-footer"
import {createClient} from "@/lib/supabase/client"

type Shared={invitation_id:string;title:string;period:string;period_start:string;completed:boolean}
export default function PeoplePage(){
 const [rows,setRows]=useState<Shared[]>([]),[status,setStatus]=useState("Opening your shared journeys…"),[ready,setReady]=useState(false),[owner,setOwner]=useState(""),[attempt,setAttempt]=useState(0),[busy,setBusy]=useState("")
 const generation=useRef(0),lock=useRef(false)
 useEffect(()=>{
  const client=createClient()
  let active=true
  async function load(){
   const g=++generation.current
   setRows([]);setReady(false);setStatus("Opening your shared journeys…")
   try{
    const {data:{user},error}=await client.auth.getUser()
    if(error)throw error
    if(!user){if(active&&g===generation.current){setOwner("");setStatus("Sign in to see your shared journeys.")};return}
    if(active&&g===generation.current)setOwner(user.id)
    const {data,error:err}=await client.rpc("becoming_shared_intentions")
    if(err)throw err
    if(active&&g===generation.current){setOwner(user.id);setRows(data??[]);setReady(true);setStatus("")}
   }catch{if(active&&g===generation.current){setStatus("Shared journeys could not load. The invitation system may not be activated yet. Try Refresh.")}}
  }
  void load()
  const {data:{subscription}}=client.auth.onAuthStateChange((event)=>{
   if(event==="SIGNED_OUT"||event==="SIGNED_IN"){++generation.current;setRows([]);setOwner("");setReady(false);setStatus("Checking your account…");if(event==="SIGNED_IN")setAttempt(n=>n+1);else setStatus("Sign in to see your shared journeys.")}
  })
  const onFocus=()=>{if(!lock.current)void load()}
  window.addEventListener("focus",onFocus)
  return()=>{active=false;++generation.current;subscription.unsubscribe();window.removeEventListener("focus",onFocus)}
 },[attempt])
 async function leave(id:string){
  if(lock.current||!ready||!owner||!window.confirm("Leave this shared intention? You will no longer have access."))return
  lock.current=true;setBusy(id);setStatus("")
  const g=generation.current
  try{
   const client=createClient()
   const {data:{user},error:authError}=await client.auth.getUser()
   if(authError||user?.id!==owner)throw Error("Account changed")
   const {error}=await client.rpc("becoming_end_invite",{p_id:id})
   if(error)throw error
   if(g===generation.current){setRows(old=>old.filter(x=>x.invitation_id!==id));setStatus("You have left this shared intention.")}
  }catch{if(g===generation.current)setStatus("Could not leave this intention. Refresh and try again.")}
  finally{lock.current=false;setBusy("")}
 }
 return <><Navigation/><main className="becoming-surface min-h-screen pt-16 pb-20 md:pb-0">
 <header className="grid md:grid-cols-[55%_45%] bg-[#006D73] text-[#F7EBD8] overflow-hidden">
 <div className="p-7 md:p-14 lg:p-20 flex flex-col justify-center gap-4"><p className="uppercase tracking-[.2em] text-xs text-[#FFBF00] font-semibold">Becoming together</p><h1 className="becoming-display italic text-5xl md:text-7xl">Gather your favorite humans.</h1><p className="font-serif text-xl md:text-2xl">Some lovely things in life are even lovelier with company.</p></div>
 <img src="/chapter-november.webp" alt="" className="w-full h-56 md:h-full md:max-h-[440px] object-cover"/>
 </header>
 <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-6">
 <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-[#006D73]">Our little corner of the world</p><h2 className="becoming-display text-4xl mt-2">Shared journeys</h2></div><button className="underline min-h-11 text-sm" disabled={!!busy} onClick={()=>setAttempt(n=>n+1)}>Refresh</button></div>
 <p role="status" className="text-sm">{status}</p>
 {ready&&rows.length===0&&<div className="rounded-2xl overflow-hidden border border-[#D6C9B4] bg-[#FFFCF5] grid md:grid-cols-[40%_60%]"><img src="/chapter-february.webp" alt="" className="w-full h-48 md:h-full object-cover"/><div className="p-6 sm:p-9 space-y-4"><Users aria-hidden="true" className="text-[#006D73]"/><h3 className="becoming-display italic text-3xl">Room for a little company.</h3><p>Accepted invitations will appear here. To invite someone yourself, open one of your saved intentions and choose Invite someone.</p><Link href="/home#my-year" className="becoming-button">Open my intentions</Link></div></div>}
 {ready&&rows.length>0&&<div className="grid md:grid-cols-2 gap-4">{rows.map(row=><article key={row.invitation_id} className="rounded-2xl border border-[#D6C9B4] bg-[#FFFCF5] overflow-hidden"><div className="bg-[#E8BBD5] text-[#791D35] px-5 py-4 flex items-center gap-2"><Heart size={18} aria-hidden="true"/><p className="text-xs uppercase tracking-widest">Shared intention</p></div><div className="p-5 space-y-3"><h3 className="becoming-display text-3xl">{row.title}</h3><p className="text-sm">{row.period==="year"?"Year":row.period==="month"?"Month":row.period==="week"?"Week of":"Day"} · {row.period_start}</p><p className="text-sm text-[#006D73]">{row.completed?"Completed by the owner":"A journey in progress"}</p><button disabled={!!busy} className="underline min-h-11 text-sm" onClick={()=>void leave(row.invitation_id)}>{busy===row.invitation_id?"Leaving…":"Leave shared intention"}</button></div></article>)}</div>}
 {!ready&&!owner&&status==="Sign in to see your shared journeys."&&<Link href="/auth/login" className="text-[#103B80] underline">Sign in to Becoming</Link>}
 <aside className="rounded-xl bg-[#103B80] text-[#F7EBD8] p-5"><p className="font-serif italic text-2xl">A little privacy is a lovely thing.</p><p className="text-sm mt-2">Only the intentions you explicitly share become visible to people you invite. Your other dreams, photos and reflections belong to you.</p></aside>
 </section><StudioFooter/></main></>
}
