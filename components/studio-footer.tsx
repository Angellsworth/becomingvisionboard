export function StudioFooter() {
 return <footer className="bg-[#103B80] text-[#F7EBD8] px-6 py-8 text-center">
  <p className="font-serif italic text-3xl">becoming.<sup className="text-xs not-italic align-super ml-1">™</sup></p>
  <p className="font-serif italic text-lg mt-1">The art of being alive.</p>
  <div className="w-10 h-px bg-[#FFBF00] mx-auto my-5"/>
  <p className="text-xs tracking-[.12em]">A creation of <span className="font-semibold">Style Script Studio</span></p>
  <p className="text-xs mt-2">© {new Date().getFullYear()} Style Script Studio. All rights reserved.</p>
 </footer>
}
