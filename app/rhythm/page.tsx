import {Navigation} from "@/components/navigation"
import {RecurringCommitments} from "@/components/recurring-commitments"
import {WeeklyRhythm} from "@/components/weekly-rhythm"
import {StudioFooter} from "@/components/studio-footer"
export default function RhythmPage(){
 return <><Navigation/><main className="becoming-surface min-h-screen pt-16 pb-24 md:pb-0"><header className="grid md:grid-cols-[60%_40%] bg-[#006D73] text-[#F7EBD8]"><div className="p-7 md:p-12 space-y-3"><p className="text-xs uppercase tracking-widest text-[#FFBF00]">The art of making room</p><h1 className="becoming-display italic text-5xl md:text-6xl">My rhythm.</h1><p className="font-serif text-xl">A life well lived is not a life completely filled.</p><p>See your week, change your plans, and leave room for yourself.</p></div><img src="/chapter-july.webp" alt="" className="w-full h-40 md:h-full md:max-h-64 object-cover"/></header><div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-6"><nav aria-label="Rhythm sections" className="flex flex-wrap gap-3"><a href="#commitments" className="becoming-button">My calendar</a><a href="#life-budget" className="rounded-full border border-[#006D73] px-5 py-3 text-sm font-medium">My available time</a></nav><RecurringCommitments/><WeeklyRhythm/></div><StudioFooter/></main></>
}
