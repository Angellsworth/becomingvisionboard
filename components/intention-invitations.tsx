"use client"
import {useEffect,useState,useRef} from "react"
import {createClient} from "@/lib/supabase/client"
import {Users,Copy} from "lucide-react"

type Invite={id:string;invited_email:string;state:string;expires_at:string}
export function IntentionInvitations({id,owner}:{id:string;owner:string}){
 const [open,setOpen]=useState(false),[email,setEmail]=useState(""),[invites,setInvites]=useState<Invite[]>([]),[link,setLink]=useState(""),[status,setStatus]=useState(""),[ready,setReady]=useState(false),[busy,setBusy]=useState(false)
 const generation=useRef(0)
 const lock=useRef(false)
 async function refresh(g:number){
   const client=createClient()
   const {data:{user},error:authError}=await client.auth.getUser()
   if(authError||user?.id!==owner)throw Error("Account changed")
   const {data,error}=await client.rpc("becoming_owned_invites",{p_intention:id})
   if(error)throw error
   if(g===generation.current){setInvites(data??[]);setReady(true)}
 }
 useEffect(()=>{
   if(!open)return
   const g=++generation.current
   setReady(false);setLink("");setInvites([]);setStatus("")
   void refresh(g).catch(()=>{if(g===generation.current)setStatus("Invitations are not available yet. Your intention remains saved.")})
   const {data:{subscription}}=createClient().auth.onAuthStateChange((event,session)=>{
     if(event==="SIGNED_OUT"||(session&&session.user.id!==owner)){++generation.current;setOpen(false);setLink("");setEmail("");setInvites([]);setReady(false)}
   })
   return()=>{++generation.current;subscription.unsubscribe()}
 },[open,id,owner])
 async function act(kind:"invite"|"end",inviteId?:string){
   if(lock.current||!ready)return
   lock.current=true;setBusy(true);setStatus("")
   const g=generation.current
   try{
     const client=createClient()
     const {data:{user},error:authError}=await client.auth.getUser()
     if(authError||user?.id!==owner)throw Error("Account changed")
     if(kind==="invite"){
       const {data,error}=await client.rpc("becoming_invite_intention",{p_intention:id,p_email:email.trim()})
       if(error||typeof data!=="string")throw error??Error("No invitation")
       if(g===generation.current){setLink(window.location.origin+"/invite#"+data);setEmail("");setStatus("Invitation created. Copy and send the link yourself.")}
     }else{
       const {error}=await client.rpc("becoming_end_invite",{p_id:inviteId})
       if(error)throw error
       if(g===generation.current){setLink("");setStatus("Access removed.")}
     }
     try{await refresh(g)}catch{if(g===generation.current)setStatus("Change saved, but the invitation list could not refresh. Reopen this panel.")}
   }catch{if(g===generation.current)setStatus(kind==="invite"?"Could not create invitation. Check the email or an existing invitation.":"Could not remove access. Please try again.")}
   finally{lock.current=false;setBusy(false)}
 }
 return <div className="border-t border-[#D6C9B4] pt-2">
 <button type="button" aria-expanded={open} disabled={busy} onClick={()=>setOpen(v=>!v)} className="flex items-center gap-2 min-h-11 font-medium text-[#006D73]"><Users size={18} aria-hidden="true"/> {open?"Close invitations":"Invite someone"}</button>
 {open&&<section className="rounded-xl bg-[#006D73] p-4 space-y-3 text-[#F7EBD8]">
 <h3 className="becoming-display italic text-2xl">Better together.</h3>
 <p className="text-sm">Invite someone into this intention. Your other intentions and journal stay private. Changes to this intention are visible to people who accept.</p>
 <form className="space-y-2" onSubmit={e=>{e.preventDefault();void act("invite")}}>
 <label className="block text-sm">Their email address<input type="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} disabled={busy||!ready} className="block w-full min-h-12 p-3 mt-1 rounded-lg bg-[#FFFCF5] text-[#15233C] text-base"/></label>
 <button className="becoming-button disabled:opacity-50" disabled={busy||!ready||!email.trim()}>Create invitation link</button>
 </form>
 {link&&<div className="bg-[#F7EBD8] text-[#15233C] rounded-lg p-3 space-y-2"><label className="block text-sm">Private invitation link<input readOnly value={link} onFocus={e=>e.target.select()} className="w-full bg-white rounded p-2 mt-1 text-sm"/></label><button type="button" className="flex items-center gap-2 underline min-h-11" onClick={async()=>{try{await navigator.clipboard.writeText(link);setStatus("Link copied.")}catch{setStatus("Select the link and copy it manually.")}}}><Copy size={16}/>Copy link</button><p className="text-xs">Send it yourself by text or email. Expires after seven days.</p></div>}
 {invites.map(v=><div key={v.id} className="border-t border-white/30 pt-2 text-sm"><p className="break-all">{v.invited_email}</p><p>{v.state==="pending"&&new Date(v.expires_at)<=new Date()?"Expired":v.state}</p>{["pending","accepted"].includes(v.state)&&<button type="button" className="underline min-h-11" disabled={busy} onClick={()=>{if(window.confirm("Remove this invitation or shared access?"))void act("end",v.id)}}>Remove access</button>}</div>)}
 <p role="status" className="text-sm">{status||(!ready?"Opening invitations…":"")}</p>
 </section>}
 </div>
}
