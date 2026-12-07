import { StudioFooter } from "@/components/studio-footer"
import Link from "next/link"
import type { ReactNode } from "react"

export function AuthPortal({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
 return <>
 <main className="min-h-screen bg-[#103B80] text-[#F7EBD8] grid lg:grid-cols-2">
  <section className="relative flex flex-col overflow-hidden">
   <Link href="/" className="relative z-10 font-serif italic text-4xl px-7 pt-6 w-fit">becoming.</Link>
   <div className="relative z-10 px-7 lg:px-14 pt-7 pb-5">
    <p className="uppercase tracking-[.22em] text-xs text-[#FFBF00]">The art of being alive.</p>
    <h1 className="becoming-display italic text-5xl lg:text-7xl mt-3 max-w-xl">{title}</h1>
    <p className="font-serif text-xl mt-3">{subtitle}</p>
   </div>
   <picture className="block flex-1 overflow-hidden">
    <source media="(max-width: 767px)" srcSet="/becoming-mobile.webp"/>
    <img src="/becoming-hero.webp" alt="" className="w-full h-full max-h-64 lg:max-h-none object-cover object-center"/>
   </picture>
  </section>
  <section className="bg-[#F7EBD8] text-[#15233C] flex flex-col items-center justify-center px-6 py-10 lg:py-16">
   <div className="w-full max-w-md">
    <div className="w-16 h-1.5 bg-[#FFBF00] mb-6"/>
    {children}
    <p className="font-serif italic text-lg text-center mt-8 text-[#791D35]">What a magnificent thing it is to be unfinished.</p>
   </div>
  </section>
 </main>
 <StudioFooter />
 </>
}
