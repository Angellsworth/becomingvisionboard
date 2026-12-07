"use client"
import {useEffect,useState} from "react"

const details:Record<string,{symbol:string;invitation:string}>={
 "New Moon":{symbol:"🌑",invitation:"What might you begin?"},
 "First Quarter":{symbol:"🌓",invitation:"Give something room to grow."},
 "Full Moon":{symbol:"🌕",invitation:"Look how far you've come."},
 "Last Quarter":{symbol:"🌗",invitation:"What are you ready to put down?"}
}
type Phase={phase:string;at:string}
export function LunarRhythm({year,month}:{year:number;month:number}){
 const [result,setResult]=useState<{year:number;phases:Phase[];error:boolean}|null>(null)
 const [attempt,setAttempt]=useState(0)
 useEffect(()=>{
   if(year<1900||year>2100)return
   const controller=new AbortController()
   const years=[year,...(month===0&&year>1900?[year-1]:month===11&&year<2100?[year+1]:[])]
   Promise.all(years.map(async y=>{
     const response=await fetch("/api/moon-phases?year="+y,{signal:controller.signal})
     if(!response.ok)throw new Error("Unavailable")
     const data=await response.json()
     if(!Array.isArray(data.phases))throw new Error("Invalid data")
     return data.phases as Phase[]
   })).then(data=>{if(!controller.signal.aborted)setResult({year,phases:data.flat(),error:false})})
   .catch(()=>{if(!controller.signal.aborted)setResult({year,phases:[],error:true})})
   return ()=>controller.abort()
 },[year,month,attempt])
 const phases=result?.year===year&&!result.error?result.phases.filter(p=>{const d=new Date(p.at);return d.getFullYear()===year&&d.getMonth()===month}).sort((a,b)=>a.at.localeCompare(b.at)):[]
 const current=result?.year===year?result:null
 return <details className="rounded-2xl overflow-hidden bg-[#103B80] text-[#F7EBD8] shadow-sm group">
   <summary className="cursor-pointer min-h-11 p-5 sm:p-7 list-none flex items-center justify-between gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px]">
     <div><p className="text-xs uppercase tracking-[.18em] text-[#FFBF00] mb-2">The rhythm of things · Lunar calendar</p><h2 className="becoming-display italic text-3xl sm:text-4xl">Even the moon takes its time.</h2></div>
     <span aria-hidden="true" className="text-2xl group-open:rotate-45 transition-transform">+</span>
   </summary>
   <div className="px-5 pb-6 sm:px-7">
     <p className="text-sm mb-5">A little invitation to notice the changing sky. Reflect when it feels right for you.</p>
     {year<1900||year>2100?<p className="text-sm">Lunar dates are available for 1900–2100.</p>:!current?<p role="status" className="text-sm">Finding this month's moons…</p>:current.error?<div role="status" className="text-sm">The lunar calendar is temporarily unavailable. <button type="button" className="underline min-h-11" onClick={()=>{setResult(null);setAttempt(v=>v+1)}}>Try again</button></div>:<div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
       {phases.map(p=><div key={p.at} className="rounded-xl border border-[#F7EBD8]/25 bg-white/5 p-4">
         <span aria-hidden="true" className="text-3xl">{details[p.phase]?.symbol}</span>
         <p className="font-semibold text-sm mt-2">{p.phase}</p>
         <p className="text-[#FFBF00] text-sm"><time dateTime={p.at}>{new Date(p.at).toLocaleDateString("en-US",{month:"short",day:"numeric"})}</time></p>
         <p className="font-serif italic mt-2">{details[p.phase]?.invitation}</p>
       </div>)}
     </div>}
     <p className="text-xs mt-4">Phase dates in your device's time zone · <a className="underline" href="https://aa.usno.navy.mil/data/MoonPhases" target="_blank" rel="noreferrer">U.S. Naval Observatory</a>. Illustrations are symbolic, not location-specific views.</p>
   </div>
 </details>
}
