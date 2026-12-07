import {Navigation} from "@/components/navigation"
import {RecurringCommitments} from "@/components/recurring-commitments"
import {WeeklyRhythm} from "@/components/weekly-rhythm"
import {MyIntentions} from "@/components/my-intentions"
import {StudioFooter} from "@/components/studio-footer"
export default function IntentionsPage(){
 return <><Navigation/><main className="becoming-surface min-h-screen pt-16 pb-20 md:pb-0"><div className="max-w-6xl mx-auto px-4 sm:px-8 py-6"><div className="mb-5 rounded-2xl bg-[#006D73] text-[#F7EBD8] p-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-[#FFBF00]">The art of making room</p><h2 className="becoming-display italic text-3xl">What can your life hold?</h2></div><div className="flex flex-wrap gap-2"><a className="becoming-button" href="#commitments">My commitments ↓</a><a className="becoming-button" href="#life-budget">My Life Budget ↓</a></div></div><MyIntentions/><div className="mt-6"><RecurringCommitments/></div><div className="mt-6"><WeeklyRhythm/></div></div><StudioFooter/></main></>
}
