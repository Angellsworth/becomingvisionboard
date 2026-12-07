import Link from "next/link"
import {Navigation} from "@/components/navigation"
import {MyIntentions} from "@/components/my-intentions"
import {StudioFooter} from "@/components/studio-footer"
export default function IntentionsPage(){
 return <><Navigation/><main className="becoming-surface min-h-screen pt-16 pb-24 lg:pb-0"><div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-5"><MyIntentions/><section className="rounded-2xl bg-[#F7EBD8] p-5 space-y-2"><h2 className="becoming-display italic text-3xl">Make room for what matters.</h2><p>See your calendar and the time you have available before adding new commitments.</p><Link href="/rhythm" className="becoming-button">Open my rhythm</Link></section><div className="flex flex-wrap gap-4 text-sm"><Link id="commitments" href="/rhythm#commitments" className="underline scroll-mt-24">My calendar</Link><Link id="life-budget" href="/rhythm#life-budget" className="underline scroll-mt-24">My available time</Link></div></div><StudioFooter/></main></>
}
