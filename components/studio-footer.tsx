export function StudioFooter() {
 return <footer className="relative isolate z-10 w-full shrink-0 overflow-hidden bg-[#103B80] text-[#F7EBD8] px-6 py-8 text-center" style={{backgroundColor:"#103B80",backgroundImage:"none"}}>
  <p className="font-serif italic text-3xl">becoming.<sup className="text-xs not-italic align-super ml-1">™</sup></p>
  <p className="font-serif italic text-lg mt-1">The art of being alive.</p>
  <div className="w-10 h-px bg-[#FFBF00] mx-auto my-5"/>
  <p className="text-xs mt-2">© {new Date().getFullYear()} Style Script Studio. All rights reserved.</p>
 </footer>
}
