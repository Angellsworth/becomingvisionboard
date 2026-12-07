"use client"
import {useState} from "react"
import Link from "next/link"
import {AuthPortal} from "@/components/auth-portal"
import {createClient} from "@/lib/supabase/client"
export default function ForgotPassword(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("")
 return <AuthPortal title="Find your way back." subtitle="Your journey is still here."><form className="w-full space-y-5" onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage("");try{const {error}=await createClient().auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/reset-password"});if(error)throw error;setMessage("If an account exists for this email, check your inbox for a recovery link.")}catch{setMessage("Unable to request recovery right now. Please try again later.")}finally{setBusy(false)}}}><h1 className="font-serif text-3xl">Reset your password</h1><label className="block">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="block w-full border rounded p-3 bg-white min-h-12"/></label><button disabled={busy} className="becoming-button disabled:opacity-50">{busy?"Sending…":"Send recovery link"}</button><p role="status">{message}</p><Link href="/auth/login" className="underline">Back to sign in</Link></form></AuthPortal>
}
