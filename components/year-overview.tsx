"use client"

import { useCalendar } from "./calendar-provider"
import { useEffect, useState } from "react"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { useVisionImage } from "@/lib/supabase/vision-images"
import { ArrowRight, ImageIcon } from "lucide-react"

interface CollageImage {
  id: string
  url: string
  storagePath?: string
  x: number
  y: number
  width: number
  height: number
  rotation: number
  zIndex: number
}

interface MonthData {
  slug: string
  name: string
  images: CollageImage[]
  direction: string
  practicesCount: number
  hasReflection: boolean
  color: string
}

const MONTHS = [
  { name: "January", slug: "january", color: "lyons-blue" },
  { name: "February", slug: "february", color: "damson" },
  { name: "March", slug: "march", color: "primrose-pink" },
  { name: "April", slug: "april", color: "lemon-grass" },
  { name: "May", slug: "may", color: "branded-melon" },
  { name: "June", slug: "june", color: "winterberry" },
  { name: "July", slug: "july", color: "poppy-red" },
  { name: "August", slug: "august", color: "chili-oil" },
  { name: "September", slug: "september", color: "bronze-brown" },
  { name: "October", slug: "october", color: "hot-chocolate" },
  { name: "November", slug: "november", color: "damson" },
  { name: "December", slug: "december", color: "lyons-blue" },
]

export function YearOverview() {
  const { year } = useCalendar()
  return <YearContent key={year} year={year} />
}

function YearContent({year}: {year:number}) {
  const [monthsData, setMonthsData] = useState<MonthData[]>([])
  const [status,setStatus] = useState("Loading your year…")
  const [attempt,setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    async function load() {
      setStatus("Loading your year…")
      setMonthsData([])
      try {
        const client = createBrowserClient()
        const {data:{user},error:authError} = await client.auth.getUser()
        if(authError || !user) throw Error("Sign in required")
        const [boards, practices] = await Promise.all([
          client.from("monthly_collages").select("month,images,direction,reflection").eq("user_id",user.id).eq("year",year),
          client.from("practices").select("month").eq("user_id",user.id).eq("year",year)
        ])
        if(boards.error || practices.error) throw Error("Unable to load year")
        if(!active) return
        setMonthsData(MONTHS.map((month,index)=>{
          const board=boards.data?.find(b=>b.month===index+1)
          const reflection=board?.reflection
          let hasReflection=typeof reflection==="string" && !!reflection.trim()
          if(hasReflection) {
            try { const parsed=JSON.parse(reflection); if(parsed && typeof parsed==="object" && !Array.isArray(parsed)) hasReflection=Object.values(parsed).some(v=>typeof v==="string" && !!v.trim()) } catch {}
          }
          return {...month, images:Array.isArray(board?.images)?(board?.images ?? []):[], direction:board?.direction??"", practicesCount:(practices.data??[]).filter(p=>p.month===index+1).length,hasReflection}
        }))
        setStatus("")
      } catch { if(active) setStatus("Could not load your year. Please retry.") }
    }
    void load()
    return ()=>{active=false}
  }, [year,attempt])

  return (
    <div className="min-h-screen bg-gradient-to-b from-paper via-lemon-grass/10 to-primrose-pink/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-light text-ink mb-4">{year} Overview</h1>
          <p className="text-bronze-brown text-lg">The evolution of your becoming</p>
        </div>

        {status && <p role="status" className="text-center mb-8">{status} {status.startsWith("Could not") && <button className="underline" onClick={()=>setAttempt(a=>a+1)}>Retry</button>}</p>}
        {/* Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {monthsData.map((month) => (
            <MonthCard key={month.slug} month={month} />
          ))}
        </div>

      </div>
    </div>
  )
}

interface MonthCardProps {
  month: MonthData
}

function MonthCard({ month }: MonthCardProps) {
  const hasContent = month.images.length > 0 || month.direction.length > 0 || month.practicesCount > 0 || month.hasReflection

  return (
    <Link
      href={`/months/${month.slug}`}
      className="group block bg-card rounded-lg overflow-hidden border border-bronze-brown/10 hover:border-branded-melon/30 transition-all hover:shadow-lg"
    >
      {/* Collage Preview */}
      <div className="relative aspect-[16/9] bg-gradient-to-br from-primrose-pink/20 via-paper to-lemon-grass/20 overflow-hidden">
        {month.images.length > 0 ? (
          <div className="absolute inset-0">
            {month.images.slice(0, 5).map((image) => (
              <div
                key={image.id}
                className="absolute"
                style={{
                  left: `${image.x}%`,
                  top: `${image.y}%`,
                  width: `${image.width}%`,
                  height: `${image.height}%`,
                  transform: `rotate(${image.rotation}deg)`,
                  zIndex: image.zIndex,
                }}
              >
                <OverviewImage image={image} month={month.name} />
              </div>
            ))}
            {month.images.length > 5 && (
              <div className="absolute bottom-2 right-2 bg-bronze-brown/80 text-paper px-2 py-1 rounded text-xs">
                +{month.images.length - 5} more
              </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-bronze-brown/30">
            <ImageIcon className="w-12 h-12" />
          </div>
        )}
      </div>

      {/* Month Info */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-serif text-2xl text-ink">{month.name}</h3>
          <ArrowRight className="w-5 h-5 text-bronze-brown group-hover:text-branded-melon group-hover:translate-x-1 transition-all" />
        </div>

        {hasContent ? (
          <div className="space-y-2 text-sm text-bronze-brown">
            {month.direction && (
              <p className="line-clamp-2 italic text-ink/70">
                "{month.direction.length > 80 ? `${month.direction.substring(0, 80)}...` : month.direction}"
              </p>
            )}
            <div className="flex gap-4 text-xs">
              {month.images.length > 0 && <span>Vision board</span>}
              {month.practicesCount > 0 && <span>Practices</span>}
              {month.hasReflection && <span>Reflection</span>}
            </div>
          </div>
        ) : (
          <p className="text-sm text-bronze-brown/50 italic">Space for what comes next</p>
        )}
      </div>
    </Link>
  )
}

function OverviewImage({image,month}:{image:CollageImage;month:string}) {
  const {src,failed}=useVisionImage(image.url,image.storagePath)
  return <img src={src || "/placeholder.svg"} alt={failed?"Image unavailable":month+" collage"} loading="lazy" className="w-full h-full object-cover rounded-sm shadow-md" />
}
