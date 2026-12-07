"use client"
import { ConnectedIntentions } from "@/components/connected-intentions"
import Link from "next/link"
import { chapters } from "@/lib/becoming-chapters"
import { LunarRhythm } from "./lunar-rhythm"
import { StudioFooter } from "./studio-footer"
import { useCalendar } from "./calendar-provider"
import { MonthlyCollage } from "./monthly-collage"
import { BecomingDirection } from "./becoming-direction"
import { BecomingPractices } from "./becoming-practices"
import { MonthlyReflection } from "./monthly-reflection"

interface MonthlyViewProps {
  month: string
}

export function MonthlyView({ month }: MonthlyViewProps) {
  const { year } = useCalendar()
  const index = chapters.findIndex(chapter=>chapter.slug===month)
  const chapter=chapters[index]??chapters[0]
  const previous=chapters[index-1],next=chapters[index+1]

  return (
    <div className="min-h-screen becoming-surface bg-[#F7EBD8] pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Month Header */}
        <nav aria-label="Chapter navigation" className="flex items-center justify-between gap-2 mb-4 text-[#103B80] text-sm min-h-11">
          <span>{previous&&<Link className="inline-flex items-center min-h-11 underline" href={"/months/"+previous.slug}>← {previous.name}</Link>}</span>
          <Link className="inline-flex items-center min-h-11 underline" href="/months">All chapters</Link>
          <span>{next&&<Link className="inline-flex items-center min-h-11 underline" href={"/months/"+next.slug}>{next.name} →</Link>}</span>
        </nav>
        <header className="rounded-[2rem] overflow-hidden mb-6 grid md:grid-cols-[55%_45%]" style={{background:chapter.color,color:chapter.ink}}>
          <div className="p-7 md:p-12 flex flex-col justify-center gap-4">
            <p className="uppercase tracking-[.18em] text-xs font-semibold">Chapter {String(index+1).padStart(2,"0")} · {chapter.name} {year}</p>
            <h1 className="becoming-display italic text-5xl md:text-7xl">{chapter.title}</h1>
            <p className="font-serif text-xl md:text-2xl">{chapter.prompt}</p><div className="border-t border-current/25 pt-3 flex flex-wrap items-center gap-x-3 gap-y-1"><span className="text-xl" aria-hidden="true">{chapter.zodiacSymbols}</span><span className="text-xs">{chapter.zodiac}</span><span className="text-xs italic">{chapter.seasonalInvitation}</span></div>
          </div>
          <img src={chapter.image} alt="" className="w-full h-48 md:h-full md:max-h-96 object-cover" style={{objectPosition:chapter.position}}/>
        </header>

        {/* Monthly Collage */}
        <section className="mb-8">
          <MonthlyCollage key={`${year}-${month}`} month={month} year={year} />
        </section>

        {/* Becoming Direction */}
        <section className="mb-8">
          <BecomingDirection key={`${year}-${month}`} month={month} year={year} />
        </section>

        <section className="mb-8"><ConnectedIntentions key={year+"-"+month} period="month" start={year+"-"+String(index+1).padStart(2,"0")+"-01"}/></section>
        {/* Becoming Practices */}
        <section className="mb-8">
          <BecomingPractices key={`${year}-${month}`} month={month} year={year} />
        </section>

        <section className="mb-8"><LunarRhythm key={year+"-"+month} year={year} month={index}/></section>

        {/* Reflection */}
        <section className="mb-8">
          <MonthlyReflection key={`${year}-${month}`} month={month} year={year} />
        </section>
      </div>
      <StudioFooter />
    </div>
  )
}
