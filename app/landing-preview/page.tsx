import Link from "next/link"

const features = [
 ["Learn","Open your mind.","#F5E477"],
 ["Grow","Make room for change.","#F47B68"],
 ["Explore","Follow your curiosity.","#C8D4A4"],
 ["Create","Imagine what could be.","#E8BBD5"],
 ["Connect","Make life lovelier together.","#F7EBD8"],
]

export default function LandingPreview() {
 return <main className="becoming-surface min-h-screen">
  <header className="flex items-center justify-between px-6 py-5 md:px-12">
   <Link href="/landing-preview" className="becoming-display text-4xl">becoming.</Link>
   <Link href="/auth/login" className="underline underline-offset-4">Sign in</Link>
  </header>
  <section className="grid md:grid-cols-2 bg-[#163EAB] text-[#F7EBD8]">
   <div className="flex flex-col justify-center items-start gap-6 p-8 md:p-16">
    <p className="uppercase tracking-widest text-sm text-[#FFBF00]">The art of being alive.</p>
    <h1 className="becoming-display text-5xl md:text-7xl">Oh, the things you might yet become.</h1>
    <p className="max-w-md text-lg">A creative space for growth, learning, doing, and living a more intentional life.</p>
    <Link href="/auth/sign-up" className="becoming-button">Begin anywhere <span aria-hidden="true">→</span></Link>
    <Link href="#possibilities" className="underline underline-offset-4">Explore the possibilities</Link>
   </div>
   <div className="relative min-h-[340px] md:min-h-[560px] overflow-hidden bg-[#FFBF00] flex items-center justify-center p-8">
    {/* Temporary architectural study; replace with approved clean artwork before release. */}
    <svg viewBox="0 0 480 520" className="w-full max-w-lg" role="img" aria-label="An architectural study of an open teal doorway and ascending steps">
     <rect width="480" height="520" fill="#FFBF00"/>
     <path d="M55 520V190a185 185 0 0 1 370 0v330" fill="#F47B68"/>
     <path d="M105 520V195a135 135 0 0 1 270 0v325" fill="#F7EBD8"/>
     <path d="M145 520V205a95 95 0 0 1 190 0v315" fill="#006D73"/>
     <path d="M175 520V210a65 65 0 0 1 130 0v310" fill="#B8DBE5"/>
     <circle cx="260" cy="220" r="30" fill="#FFBF00"/>
     <path d="M175 520V370l130-100v250" fill="#F7EBD8"/>
     {Array.from({length:7},(_,i)=><path key={i} d={`M175 ${510-i*25}h130v-12H175z`} fill="#C9A77D"/>)}
     <path d="M145 520V205l-65 45v270z" fill="#163EAB"/>
     <path d="M335 520V205l65 45v270z" fill="#006D73"/>
    </svg>
   </div>
  </section>
  <section id="possibilities" className="grid grid-cols-2 md:grid-cols-5">
   {features.map(([title,description,color])=><article key={title} style={{background:color}} className="p-6 md:p-8 min-h-40"><h2 className="becoming-display text-3xl">{title}</h2><p className="mt-3">{description}</p></article>)}
  </section>
  <footer className="bg-[#791D35] text-[#F7EBD8] p-10 md:p-16 text-center">
   <p className="becoming-display text-3xl md:text-5xl max-w-3xl mx-auto">Of all the things you will ever create, your life is the great original.</p>
  </footer>
 </main>
}
