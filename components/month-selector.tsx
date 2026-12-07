"use client"

import { useCalendar } from "./calendar-provider"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { chapters } from "@/lib/becoming-chapters"
import { StudioFooter } from "./studio-footer"

export function MonthSelector() {
  const { year, today } = useCalendar()
  return (
    <div className="becoming-surface bg-[#F7EBD8] min-h-screen pb-20 md:pb-0">
      <header className="bg-[#103B80] text-[#F7EBD8] grid md:grid-cols-2 overflow-hidden">
        <div className="p-7 md:p-14 flex flex-col justify-center gap-4">
          <p className="text-[#FFBF00] uppercase tracking-[.2em] text-xs font-semibold">Twelve chapters · {year}</p>
          <h1 className="becoming-display italic text-5xl md:text-7xl">A year of possibilities.</h1>
          <p className="font-serif text-xl md:text-2xl">Twelve little doorways into the life you're making. Open any one.</p>
        </div>
        <img src="/becoming-hero.webp" alt="" className="w-full h-52 md:h-full md:max-h-96 object-cover"/>
      </header>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {chapters.map((chapter,index)=>{
          const current=year===today.getFullYear()&&index===today.getMonth()
          return <Link key={chapter.slug} href={"/months/"+chapter.slug} aria-current={current?"date":undefined} className="group flex flex-col overflow-hidden rounded-t-[5rem] rounded-b-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 shadow-sm hover:shadow-md transition-shadow" style={{background:chapter.color,color:chapter.ink}}>
            <img src={chapter.image} alt="" className="w-full aspect-[4/3] object-cover" style={{objectPosition:chapter.position}} loading="lazy"/>
            <div className="p-3 sm:p-5 flex flex-col flex-1 gap-2">
              <div className="flex flex-wrap items-center justify-between gap-1"><p className="text-xs font-semibold uppercase tracking-wider">{chapter.name}</p><span className="text-lg tracking-wider" aria-label={chapter.zodiac} title={chapter.zodiac}>{chapter.zodiacSymbols}</span></div>
              <h2 className="becoming-display text-2xl sm:text-3xl">{chapter.title}</h2>
              {current&&<span className="text-xs underline">Current chapter</span>}
              <ArrowUpRight aria-hidden="true" className="mt-auto self-end" size={20}/>
            </div>
          </Link>
        })}
      </div>
      <StudioFooter />
    </div>
  )
}
