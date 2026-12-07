import { StudioFooter } from "@/components/studio-footer"
import Link from "next/link"

const features = [
 ["Learn","Expand your mind and perspective."],
 ["Grow","Build habits and new possibilities."],
 ["Explore","Go places — in life, work, and mind."],
 ["Create","Make, plan, experiment, and play."],
 ["Connect","Gather, share, and be inspired."],
]

function Sunburst() {
 return <svg viewBox="0 0 160 76" className="w-28 md:w-36 mx-auto text-[#FFBF00]" aria-hidden="true"><path d="M40 72a40 40 0 0 1 80 0Z" fill="currentColor"/>{Array.from({length:13},(_,i)=>{const a=Math.PI+i*Math.PI/12;return <line key={i} x1={80+48*Math.cos(a)} y1={72+48*Math.sin(a)} x2={80+70*Math.cos(a)} y2={72+70*Math.sin(a)} stroke="currentColor" strokeWidth="3"/>})}</svg>
}

export default function LandingPage() {
 return <main className="min-h-screen bg-[#F7EBD8] text-[#15233C]">
  <section className="bg-[#103B80] text-[#F7EBD8] relative overflow-hidden">
   <header className="relative z-10 flex items-center justify-between gap-4 px-6 md:px-[8%] py-5">
    <Link href="/" className="font-serif italic text-2xl">becoming.</Link>
    <nav aria-label="Main navigation" className="hidden lg:flex gap-7 uppercase tracking-[.18em] text-xs">
     <Link href="/" className="border-b-2 border-[#FFBF00] pb-2">Home</Link>
     {features.map(([name])=><a key={name} href={"#"+name.toLowerCase()}>{name}</a>)}
    </nav>
    <Link href="/auth/login" className="rounded-full bg-[#F7EBD8] text-[#15233C] px-6 py-3 uppercase tracking-widest text-xs font-semibold">Sign in</Link>
   </header>
   <div className="grid md:grid-cols-[45%_55%] items-stretch">
    <div className="px-6 md:pl-[12%] md:pr-3 pt-5 md:py-12 text-center md:text-left flex flex-col justify-center">
     <div className="w-fit mx-auto md:mx-0"><Sunburst/><h1 className="font-serif italic font-medium leading-[.9] tracking-[-.055em] text-[clamp(3.8rem,8.4vw,9rem)]">becoming.</h1></div>
     <p className="font-serif italic text-[clamp(1.6rem,3vw,3.5rem)] mt-3 leading-tight">The art of being alive.</p>
     <div className="h-1.5 w-24 bg-[#FFBF00] mx-auto md:mx-0 my-6"/>
     <div className="hidden md:block">
      <p className="uppercase tracking-[.2em] text-sm lg:text-base leading-relaxed max-w-md">A creative space for growth, learning, doing, and living a more intentional life.</p>
      <div className="flex flex-wrap gap-3 mt-7">
       <Link href="/auth/sign-up" className="rounded-full bg-[#FFBF00] text-[#15233C] px-6 py-4 uppercase tracking-widest text-xs font-bold">Begin your journey →</Link>
       <a href="#possibilities" className="rounded-full border border-[#F7EBD8] px-6 py-4 uppercase tracking-widest text-xs">Learn more</a>
      </div>
     </div>
    </div>
    <picture className="block w-full">
     <source media="(max-width: 767px)" srcSet="/becoming-mobile.webp"/>
     <img src="/becoming-hero.webp" alt="Open teal doors and sunlit stairs through a golden arch, surrounded by bright flowers" className="w-full h-full object-cover" fetchPriority="high"/>
    </picture>
   </div>
  </section>
  <section className="md:hidden text-center px-8 py-9 bg-[#F7EBD8]">
   <p className="uppercase tracking-[.18em] text-sm font-semibold leading-relaxed">A creative space for growth, learning, doing, and living a more intentional life.</p>
   <Link href="/auth/sign-up" className="inline-block mt-6 rounded-full bg-[#FFBF00] px-8 py-4 uppercase tracking-widest font-bold text-sm">Begin anywhere →</Link>
  </section>
  <section id="possibilities" className="grid grid-cols-2 md:grid-cols-5 px-5 md:px-8 py-5 gap-y-6">
   {features.map(([name,description],i)=><article id={name.toLowerCase()} key={name} className="text-center px-3 md:border-r md:last:border-r-0 border-[#BDAE91] scroll-mt-4">
    <div aria-hidden="true" className="mx-auto w-full max-w-[220px] h-[90px] bg-no-repeat" style={{backgroundImage:"url(/becoming-features.webp)",backgroundSize:"500% 100%",backgroundPosition:(i*25)+"% center"}}/>
    <h2 className="uppercase tracking-[.16em] font-semibold text-base mt-2">{name}</h2>
    <p className="font-serif italic text-lg leading-tight max-w-[210px] mx-auto">{description}</p>
   </article>)}
  </section>
  <StudioFooter />
 </main>
}
