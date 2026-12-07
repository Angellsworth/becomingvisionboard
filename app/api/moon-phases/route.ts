import { NextResponse } from "next/server"

const names = ["New Moon","First Quarter","Full Moon","Last Quarter"]

export async function GET(request: Request) {
  const value = new URL(request.url).searchParams.get("year") ?? ""
  const year = Number(value)
  if (!/^\d{4}$/.test(value) || year < 1900 || year > 2100) {
    return NextResponse.json({error:"Lunar dates are available for 1900–2100."},{status:400})
  }
  try {
    const response = await fetch("https://aa.usno.navy.mil/api/moon/phases/year?year="+year,{
      next:{revalidate:86400*30},signal:AbortSignal.timeout(8000)
    })
    if (!response.ok) throw new Error("Source unavailable")
    const data = await response.json()
    if (!Array.isArray(data.phasedata) || data.phasedata.length < 48) throw new Error("Incomplete data")
    const phases = data.phasedata.map((p:{phase:string;year:number;month:number;day:number;time:string})=>{
      if(!names.includes(p.phase)||p.year!==year||!Number.isInteger(p.month)||p.month<1||p.month>12||!Number.isInteger(p.day)||p.day<1||p.day>31||!/^\d{2}:\d{2}$/.test(p.time))throw new Error("Invalid phase")
      return {phase:p.phase,at:new Date(Date.UTC(p.year,p.month-1,p.day,Number(p.time.slice(0,2)),Number(p.time.slice(3,5)))).toISOString()}
    })
    return NextResponse.json({phases},{headers:{"Cache-Control":"public, max-age=86400, s-maxage=2592000"}})
  } catch {
    return NextResponse.json({error:"The lunar calendar is temporarily unavailable."},{status:503})
  }
}
