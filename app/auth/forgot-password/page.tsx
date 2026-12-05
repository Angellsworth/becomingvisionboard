"use client"
import {useState} from "react"
import Link from "next/link"
import {createClient} from "@/lib/supabase/client"
export default function ForgotPassword(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("")
 return <main className="min-h-screen bg-paper flex items-center justify-center p-6"><form className="w-full max-w-sm space-y-5" onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage("");try{const {error}=await createClient().auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/reset-password"});if(error)throw error;setMessage("If an account exists for this email, check your inbox for a recovery link.")}catch{setMessage("Unable to request recovery right now. Please try again later.")}finally{setBusy(false)}}}><h1 className="font-serif text-3xl">Reset your password</h1><label className="block">Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="block w-full border rounded p-3"/></label><button disabled={busy} className="bg-dusk-blue text-white rounded px-4 py-3">{busy?"Sending…":"Send recovery link"}</button><p role="status">{message}</p><Link href="/auth/login" className="underline">Back to sign in</Link></form></main>
}
