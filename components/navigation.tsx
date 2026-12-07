"use client"
import {useCalendar} from "./calendar-provider"
import Link from "next/link"
import {usePathname} from "next/navigation"
import {Home,Heart,Images,Users,Settings,CalendarDays} from "lucide-react"
import {useEffect,useState} from "react"
import {createBrowserClient} from "@/lib/supabase/client"
import type {User} from "@supabase/supabase-js"
const tabs=[{href:"/home",label:"Today",Icon:Home},{href:"/intentions",label:"Intentions",Icon:Heart},{href:"/rhythm",label:"Rhythm",Icon:CalendarDays},{href:"/months",label:"Vision",Icon:Images},{href:"/people",label:"People",Icon:Users}]
export function Navigation(){
 const {year,selectedYear,selectYear,today}=useCalendar(),pathname=usePathname()
 const [user,setUser]=useState<User|null>(null)
 useEffect(()=>{let active=true;const client=createBrowserClient();void client.auth.getUser().then(({data})=>{if(active)setUser(data.user)});const {data:{subscription}}=client.auth.onAuthStateChange((_,session)=>{if(active)setUser(session?.user??null)});return()=>{active=false;subscription.unsubscribe()}},[])
 const active=(href:string)=>href==="/months"?pathname.startsWith("/month")||pathname==="/year-overview":pathname===href
 return <nav className="fixed top-0 left-0 right-0 z-50 bg-[#FFFCF5] border-b border-[#D6C9B4] text-[#15233C]"><div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16 gap-2"><Link href={user?"/home":"/"} className="font-serif text-2xl">Becoming</Link>{user?<div className="flex items-center gap-1"><button className="min-w-10 min-h-11" aria-label="Previous year" onClick={()=>selectYear(year-1)}>‹</button><button className="min-h-11 px-1" aria-label="Return to current year" title={selectedYear===null?"Current year":String(today.getFullYear())} onClick={()=>selectYear(null)}>{year}</button><button className="min-w-10 min-h-11" aria-label="Next year" onClick={()=>selectYear(year+1)}>›</button><div className="hidden lg:flex items-center gap-1">{tabs.map(({href,label,Icon})=><Link key={href} href={href} aria-current={active(href)?"page":undefined} className={"flex items-center gap-1 rounded-lg px-2 lg:px-4 min-h-11 text-sm font-medium "+(active(href)?"bg-[#103B80] text-white":"hover:bg-[#F7EBD8]")}><Icon size={17} aria-hidden="true"/>{label}</Link>)}</div><Link href="/settings" aria-label="Account" title="Account" aria-current={pathname==="/settings"?"page":undefined} className="flex min-h-11 min-w-11 items-center justify-center rounded-lg"><Settings size={21} aria-hidden="true"/></Link></div>:<div className="flex gap-4 text-sm"><Link href="/auth/login">Login</Link><Link href="/auth/sign-up">Sign up</Link></div>}</div>{user&&<div className="fixed bottom-0 left-0 right-0 lg:hidden bg-[#FFFCF5] border-t border-[#D6C9B4] pb-[env(safe-area-inset-bottom)] grid grid-cols-5">{tabs.map(({href,label,Icon})=><Link key={href} href={href} aria-current={active(href)?"page":undefined} className={"min-h-14 flex flex-col items-center justify-center gap-1 text-xs "+(active(href)?"text-[#A60D45] bg-[#F7EBD8]":"text-[#15233C]")}><Icon size={21} aria-hidden="true"/>{label}</Link>)}</div>}</nav>
}
