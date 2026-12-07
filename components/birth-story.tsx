"use client"
import {useEffect,useState} from "react"
import {createClient} from "@/lib/supabase/client"
import {useCalendar} from "./calendar-provider"
type Story={birthday:string;celebrate:boolean}
const empty:Story={birthday:"",celebrate:true}
function dateString(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function valid(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+"T12:00:00");return Number.isFinite(d.getTime())&&dateString(d)===s&&s>="1900-01-01"&&s<=dateString(new Date())}
function describe(s:string,now:Date){
 if(!valid(s))return null
 const [y,m,d]=s.split("-").map(Number)
 const age=now.getFullYear()-y-(now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d)?1:0)
 const signs=["Capricorn","Aquarius","Pisces","Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius"]
 const cuts=[20,19,21,20,21,21,23,23,23,23,22,22]
 return {age,sign:signs[(m-1+(d>=cuts[m-1]?1:0))%12],birthday:now.getMonth()+1===m&&now.getDate()===d}
}
export function BirthStory({onboarding=false}:{onboarding?:boolean}){
 const {today}=useCalendar()
 const [story,setStory]=useState<Story>(empty),[saved,setSaved]=useState<Story>(empty),[ready,setReady]=useState(false),[dismissed,setDismissed]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState("")
 useEffect(()=>{
 let active=true
 const client=createClient()
 const load=(user: {user_metadata?:Record<string,unknown>}|null)=>{
 if(!active)return
 const v=user?.user_metadata?.becoming_birth_story as {birthday?:unknown;celebrate?:boolean;dismissed?:boolean}|null|undefined
 const next={birthday:typeof v?.birthday==="string"&&valid(v.birthday)?v.birthday:"",celebrate:v?.celebrate!==false}
 setStory(next);setSaved(next);setDismissed(v?.dismissed===true||!!next.birthday);setReady(!!user)
 }
 void client.auth.getUser().then(({data,error})=>{if(error){if(active)setStatus("Unable to load your profile.");return}load(data.user)}).catch(()=>{if(active)setStatus("Unable to load your profile.")})
 const {data:{subscription}}=client.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||event==="SIGNED_IN")load(session?.user??null)})
 return()=>{active=false;subscription.unsubscribe()}
 },[])
 async function save(mode:"save"|"skip"|"clear"){
 if(busy||!ready)return
 if(mode==="save"&&!valid(story.birthday)){setStatus("Choose a valid birthday that is not in the future.");return}
 setBusy(true);setStatus("")
 try{
 const value=mode==="clear"?null:mode==="skip"?{dismissed:true}:story
 const {error}=await createClient().auth.updateUser({data:{becoming_birth_story:value}})
 if(error)throw error
 if(mode==="clear"){setStory(empty);setSaved(empty)}else if(mode==="save")setSaved({...story})
 setDismissed(mode!=="clear");setStatus(mode==="clear"?"Birthday removed.":"Saved.")
 }catch{setStatus("Couldn't save your preferences. Please try again.")}finally{setBusy(false)}
 }
 const info=describe(saved.birthday,today)
 if(onboarding&&(!ready||dismissed)){
 return ready&&info?.birthday&&saved.celebrate?<aside className="mx-4 my-6 rounded-2xl bg-[#A60D45] text-[#F7EBD8] p-6 text-center"><p className="text-[#FFBF00] uppercase tracking-widest text-xs">A celebration of you</p><h2 className="becoming-display italic text-4xl mt-3">{info.age} trips around the sun.</h2><p className="mt-3">And still, there are things you haven't tasted and versions of yourself you haven't met. Happy birthday.</p></aside>:null
 }
 return <section className="rounded-2xl overflow-hidden bg-[#103B80] text-[#F7EBD8] p-5 sm:p-8 space-y-4">
 <p className="uppercase tracking-[.18em] text-xs font-semibold text-[#FFBF00]">The beginning of you</p>
 <h2 className="becoming-display italic text-4xl">Once upon a time, you arrived.</h2>
 <p>And the world became a little more interesting.</p>
 <form className="rounded-xl bg-[#F7EBD8] text-[#15233C] p-4 space-y-4" onSubmit={e=>{e.preventDefault();void save("save")}}>
 <label className="block font-medium">When did your story begin?<input type="date" min="1900-01-01" max={dateString(today)} value={story.birthday} onChange={e=>setStory({...story,birthday:e.target.value})} className="block w-full min-h-12 mt-2 rounded-lg border border-[#9C8B72] p-3 bg-white text-base" disabled={!ready||busy}/></label>
 <label className="flex gap-2 items-center"><input type="checkbox" checked={story.celebrate} onChange={e=>setStory({...story,celebrate:e.target.checked})} disabled={!ready||busy}/> Celebrate my birthday on Today</label>
 {info&&<p className="font-serif text-xl">{info.age} trips around the sun · {info.sign} (traditional date-range sign)</p>}
 <p className="text-xs">Optional. Stored in your account preferences, not displayed to other users. You can remove it in Account. Zodiac is symbolic, not a prediction.</p>
 <button type="submit" disabled={!ready||busy||!story.birthday} className="becoming-button disabled:opacity-50">{onboarding?"Let the adventure begin":"Save preferences"}</button>
 {onboarding?<button type="button" disabled={busy||!ready} className="block underline min-h-11" onClick={()=>void save("skip")}>Perhaps another time</button>:<button type="button" disabled={busy||!ready} className="block underline min-h-11" onClick={()=>void save("clear")}>Remove birthday and preferences</button>}
 <p role="status" className="text-sm">{status}</p>
 </form></section>
}
