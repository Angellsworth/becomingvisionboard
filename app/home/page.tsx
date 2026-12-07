"use client"
import { ConnectedIntentions, localDate, weekStart } from "@/components/connected-intentions"
import { MyIntentions } from "@/components/my-intentions"
import { SleepAccounting } from "@/components/sleep-accounting"
import { BirthStory } from "@/components/birth-story"

import Link from "next/link"
import { StudioFooter } from "@/components/studio-footer"
import { Navigation } from "@/components/navigation"
import { AnnualCollage } from "@/components/annual-collage"
import { useCalendar } from "@/components/calendar-provider"
import { ArrowUpRight } from "lucide-react"

const months = ["january","february","march","april","may","june","july","august","september","october","november","december"]
const wonders = [
 "What would you make room for if you were a little less afraid?",
 "What ordinary thing deserves a little celebration?",
 "What have you always wanted to learn, just because?",
 "Where could you make a little more room for joy?",
 "What would you try if you didn't have to be good at it?",
 "Who would you love to gather around your table?",
 "What is quietly becoming possible?"
]

export default function HomePage() {
 const { today, year } = useCalendar()
 const date = today.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })
 const month = months[today.getMonth()]
 const prompt = wonders[today.getDay()]
 const cards = [
 {title:"Imagine your year",description:"Give your dreams somewhere to live.",href:"#my-year",color:"#A60D45",ink:"#F7EBD8",position:"25%"},
 {title:"Open your chapter",description:"Give this month a little direction.",href:"/months/"+month,color:"#006D73",ink:"#F7EBD8",position:"50%"},
 {title:"Look at all the life",description:"Gather the moments that made you.",href:"/year-overview",color:"#F47B68",ink:"#15233C",position:"100%"}
 ]
 return <>
  <Navigation />
  <main className="becoming-surface min-h-screen pt-16 pb-24 md:pb-0">
   <section className="bg-[#103B80] text-[#F7EBD8] grid md:grid-cols-[55%_45%] overflow-hidden">
    <div className="p-7 md:p-14 lg:p-20 flex flex-col justify-center items-start gap-5">
     <p className="uppercase tracking-[.22em] text-xs font-semibold text-[#FFBF00]">{date}</p>
     <h1 className="becoming-display italic text-[clamp(3.5rem,7vw,7rem)]">Ah, there<br/>you are.</h1>
     <div className="w-20 h-1 bg-[#FFBF00]"/>
     <p className="font-serif text-2xl md:text-3xl max-w-lg">Somewhere between an idea and an ordinary day, a life begins to change.</p>
     <Link className="becoming-button" href="/intentions">My intentions <ArrowUpRight size={18} aria-hidden="true"/></Link>
    </div>
    <picture className="block overflow-hidden">
     <source media="(max-width: 767px)" srcSet="/becoming-mobile.webp"/>
     <img src="/becoming-hero.webp" alt="" className="w-full h-full max-h-[520px] object-cover object-center"/>
    </picture>
   </section>
   <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 space-y-5"><SleepAccounting/><MyIntentions compact/></div>
   <section className="max-w-3xl mx-auto px-4 py-5"><BirthStory onboarding /></section>
   <section className="px-5 py-9 md:px-12 md:py-12 bg-[#F7EBD8]">
    <p className="uppercase tracking-[.2em] text-xs mb-2">A life in the making · {year}</p>
    <h2 className="becoming-display text-4xl md:text-5xl mb-6">Where shall we begin?</h2>
    <div className="grid md:grid-cols-3 gap-4">
     {cards.map(card=><Link key={card.title} href={card.href} className="rounded-t-[5rem] rounded-b-xl overflow-hidden flex flex-col focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4" style={{background:card.color,color:card.ink}}>
      <div className="h-28 mt-5 mx-auto w-40 rounded-t-full overflow-hidden bg-no-repeat" aria-hidden="true" style={{backgroundImage:"url(/becoming-features.webp)",backgroundSize:"500% 100%",backgroundPosition:card.position+" center"}}/>
      <div className="p-6 flex-1">
       <h3 className="becoming-display text-3xl md:text-4xl">{card.title}</h3>
       <p className="mt-2">{card.description}</p>
       <ArrowUpRight className="mt-4 ml-auto" aria-hidden="true"/>
      </div>
     </Link>)}
    </div>
   </section>
   <aside className="bg-[#E8BBD5] text-[#791D35] p-8 md:p-16 text-center">
    <p className="uppercase tracking-[.22em] text-xs mb-4">A little wonder · today's invitation</p>
    <p className="becoming-display italic text-4xl md:text-6xl max-w-3xl mx-auto">{prompt}</p>
   </aside>
   <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 grid md:grid-cols-2 gap-5"><ConnectedIntentions key={"day-"+localDate(today)} period="day" start={localDate(today)}/><ConnectedIntentions key={"week-"+weekStart(today)} period="week" start={weekStart(today)}/></section>
   <section id="my-year" className="scroll-mt-20">
    <AnnualCollage />
    <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-8"><ConnectedIntentions key={"year-"+year} period="year" start={year+"-01-01"}/></div>
   </section>
   <StudioFooter />
  </main>
 </>
}
