"use client"

import Link from "next/link"
import { Navigation } from "@/components/navigation"
import { AnnualCollage } from "@/components/annual-collage"
import { useCalendar } from "@/components/calendar-provider"
import { ArrowUpRight, CalendarDays, BookOpen, Sun } from "lucide-react"

export default function HomePage() {
 const { today, year } = useCalendar()
 const date = today.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" })
 return <>
  <Navigation />
  <main className="becoming-surface min-h-screen pt-16">
   <section className="bg-[#163EAB] text-[#F7EBD8] grid md:grid-cols-[3fr_2fr]">
    <div className="p-8 md:p-16 flex flex-col justify-center items-start gap-5">
     <p className="uppercase tracking-widest text-sm text-[#FFBF00]">{date}</p>
     <h1 className="becoming-display text-5xl md:text-7xl">Ah, there you are.</h1>
     <p className="text-lg max-w-lg">Somewhere between an idea and an ordinary day, a life begins to change.</p>
     <a className="becoming-button" href="#my-year">Revisit your vision <ArrowUpRight size={18} aria-hidden="true"/></a>
    </div>
    <div className="bg-[#FFBF00] min-h-48 flex items-center justify-center p-8">
     <Sun className="w-28 h-28 text-[#791D35]" strokeWidth={1} aria-hidden="true"/>
    </div>
   </section>
   <section aria-label="Explore your becoming" className="grid md:grid-cols-3">
    <a href="#my-year" className="bg-[#A60D45] text-white p-8 min-h-44 flex flex-col gap-3">
     <Sun aria-hidden="true"/><h2 className="becoming-display text-4xl">My year</h2><p>Imagine the bigger picture. {year}</p>
    </a>
    <Link href="/months" className="bg-[#006D73] text-white p-8 min-h-44 flex flex-col gap-3">
     <BookOpen aria-hidden="true"/><h2 className="becoming-display text-4xl">My chapters</h2><p>Give your days a little direction.</p>
    </Link>
    <Link href="/year-overview" className="bg-[#F47B68] text-[#15233C] p-8 min-h-44 flex flex-col gap-3">
     <CalendarDays aria-hidden="true"/><h2 className="becoming-display text-4xl">Look back</h2><p>Look at all the life you lived.</p>
    </Link>
   </section>
   <section id="my-year" className="scroll-mt-20">
    <AnnualCollage />
   </section>
   <aside className="bg-[#E8BBD5] text-[#791D35] p-8 md:p-16 text-center">
    <p className="uppercase tracking-widest text-sm mb-4">A little wonder</p>
    <p className="becoming-display text-4xl md:text-5xl">What would you make room for if you were a little less afraid?</p>
   </aside>
  </main>
 </>
}
