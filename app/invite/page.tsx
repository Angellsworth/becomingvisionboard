"use client"
import {useEffect,useState,useRef} from "react"
import Link from "next/link"
import {createClient} from "@/lib/supabase/client"
import {StudioFooter} from "@/components/studio-footer"
export default function InvitePage(){
 const [token,setToken]=useState(""),[email,setEmail]=useState(""),[ready,setReady]=useState(false),[status,setStatus]=useState(""),[done,setDone]=useState(false),[busy,setBusy]=useState(false)
 const lock=useRef(false)
 useEffect(()=>{
 let active=true
 const t=window.location.hash.slice(1)
 if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t))setToken(t)
 const client=createClient()
 void client.auth.getUser().then(({data})=>{if(active){setEmail(data.user?.email??"");setReady(true)}}).catch(()=>{if(active){setReady(true);setStatus("Could not check your account.")}})
 const {data:{subscription}}=client.auth.onAuthStateChange((_,session)=>{if(active){setEmail(session?.user.email??"");setReady(true)}})
 return()=>{active=false;subscription.unsubscribe()}
 },[])
 async function answer(accept:boolean){
 if(!token||!email||lock.current)return
 lock.current=true;setBusy(true);setStatus("")
 try{
 const {error}=await createClient().rpc("becoming_answer_invite",{p_token:token,p_accept:accept})
 if(error)throw error
 setDone(true);setStatus(accept?"Invitation accepted. Your shared journey begins.":"Invitation declined.");window.history.replaceState(null,"","/invite");setToken("")
 }catch{setStatus("This invitation could not be used. Check that you are signed in with the invited, verified email address, and that the invitation has not expired.")}
 finally{lock.current=false;setBusy(false)}
 }
 return <main className="becoming-surface min-h-screen bg-[#F7EBD8]">
 <div className="grid md:grid-cols-2 min-h-[70vh]"><img src="/becoming-hero.webp" alt="" className="w-full h-52 md:h-full object-cover"/>
 <section className="bg-[#006D73] text-[#F7EBD8] p-7 md:p-14 flex flex-col justify-center gap-5"><p className="text-[#FFBF00] uppercase tracking-widest text-xs">Becoming together</p><h1 className="becoming-display italic text-5xl">A little company along the way.</h1><p>Someone would love to share an intention with you. Accepting gives you access to that intention, not their private boards or journal.</p>
 {!ready?<p>Checking your account…</p>:done?<Link href="/people" className="becoming-button">Open shared journeys</Link>:!token?<p>This invitation link is missing or invalid.</p>:!email?<div className="space-y-3"><p>Sign in or create an account with the email address your inviter used. Then reopen the original invitation link.</p><Link href="/auth/login" className="becoming-button">Sign in</Link><p><Link href="/auth/sign-up" className="underline">Create an account</Link></p></div>:<div className="space-y-3"><p>Signed in as {email}</p><button disabled={busy} className="becoming-button" onClick={()=>void answer(true)}>Accept invitation</button><button disabled={busy} className="block underline min-h-11" onClick={()=>void answer(false)}>Decline invitation</button><p className="text-xs">You can leave a shared intention at any time.</p></div>}
 <p role="status">{status}</p><Link href="/home" className="underline text-sm">Back to Becoming</Link></section></div><StudioFooter/></main>
}
