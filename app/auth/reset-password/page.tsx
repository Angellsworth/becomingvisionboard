"use client"
import {useEffect,useState} from "react"
import Link from "next/link"
import {createClient} from "@/lib/supabase/client"
export default function ResetPassword(){
 const [ready,setReady]=useState(false),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("Checking recovery link…")
 useEffect(()=>{
 let active=true
 const client=createClient()
 const {data:{subscription}}=client.auth.onAuthStateChange((event)=>{if(active&&event==="PASSWORD_RECOVERY"){setReady(true);setMessage("")}})
 async function initialize(){
 try{
 const url=new URL(window.location.href),code=url.searchParams.get("code")
 if(code){const {error}=await client.auth.exchangeCodeForSession(code);if(error)throw error;if(active){setReady(true);setMessage("");window.history.replaceState(null,"",url.pathname)}}
 else {const {data:{session}}=await client.auth.getSession();if(active&&!session)setMessage("This recovery link may be expired. Request a new one.")}
 }catch{if(active)setMessage("This recovery link could not be verified. Request a new one.")}
 }
 void initialize()
 return ()=>{active=false;subscription.unsubscribe()}
 },[])
 return <main className="min-h-screen bg-paper flex items-center justify-center p-6"><form className="w-full max-w-sm space-y-4" onSubmit={async e=>{e.preventDefault();if(!ready||password!==confirm){setMessage("Passwords must match.");return}setBusy(true);try{const {error}=await createClient().auth.updateUser({password});if(error)throw error;setReady(false);setMessage("Password updated. You can return to Becoming.")}catch{setMessage("Unable to update password. Try again or request a new link.")}finally{setBusy(false)}}}><h1 className="font-serif text-3xl">Choose a new password</h1>{ready&&<><label className="block">New password<input type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e=>setPassword(e.target.value)} className="block w-full border rounded p-3"/></label><label className="block">Confirm password<input type="password" autoComplete="new-password" minLength={12} required value={confirm} onChange={e=>setConfirm(e.target.value)} className="block w-full border rounded p-3"/></label><button disabled={busy} className="bg-dusk-blue text-white rounded px-4 py-3">Update password</button></>}<p role="status">{message}</p><Link href="/auth/forgot-password" className="block underline">Request another link</Link><Link href="/home" className="block underline">Return to Becoming</Link></form></main>
}
