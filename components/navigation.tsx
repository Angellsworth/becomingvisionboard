"use client"

import { useCalendar } from "./calendar-provider"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Home, Calendar, CalendarDays, Settings, Users } from "lucide-react"
import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export function Navigation() {
  const { year, selectedYear, selectYear, today } = useCalendar()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const supabase = createBrowserClient()

  useEffect(() => {
    // Get initial user
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [supabase])


  const isActive = (path: string) => {
    return pathname === path
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-paper/95 border-b border-silver/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href={user ? "/home" : "/"} className="flex items-center gap-3">
            <h1 className="font-serif text-xl sm:text-2xl font-light tracking-wide text-ink">Becoming <span className="hidden sm:inline">{year}</span></h1>
          </Link>

          <div className="flex items-center gap-1">
            {user && (
              <>
                <button className="min-w-11 min-h-11" aria-label="Previous year" onClick={() => selectYear(year - 1)}>‹</button>
                <button className="min-h-11 px-2" aria-label="Return to current year" onClick={() => selectYear(null)} title={selectedYear === null ? "Current year" : `Return to ${today.getFullYear()}`}>{year}</button>
                <button className="min-w-11 min-h-11" aria-label="Next year" onClick={() => selectYear(year + 1)}>›</button>
                <Link
                  href="/home"
                  className={cn(
                    "hidden md:flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive("/home")
                      ? "bg-pacific-blue text-white"
                      : "text-ink hover:text-dusk-blue hover:bg-grape-soda/20",
                  )}
                >
                  <Home className="w-4 h-4" />
                  <span className="hidden sm:inline">Annual</span>
                </Link>

                <Link
                  href="/months"
                  className={cn(
                    "hidden md:flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    pathname.includes("/month")
                      ? "bg-pacific-blue text-white"
                      : "text-ink hover:text-dusk-blue hover:bg-grape-soda/20",
                  )}
                >
                  <Calendar className="w-4 h-4" />
                  <span className="hidden sm:inline">Months</span>
                </Link>

                <Link
                  href="/year-overview"
                  className={cn(
                    "hidden md:flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive("/year-overview")
                      ? "bg-pacific-blue text-white"
                      : "text-ink hover:text-dusk-blue hover:bg-grape-soda/20",
                  )}
                >
                  <CalendarDays className="w-4 h-4" />
                  <span className="hidden sm:inline">Overview</span>
                </Link>

                <Link href="/people" aria-current={isActive("/people")?"page":undefined} className={cn("hidden md:flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium",isActive("/people")?"bg-[#006D73] text-white":"text-ink hover:bg-grape-soda/20")}><Users className="w-4 h-4"/><span>People</span></Link>
                <Link
                  href="/settings" aria-label="Account settings"
                  className="hidden md:flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors text-ink hover:text-vintage-berry hover:bg-vintage-berry/10"
                >
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Account</span>
                </Link>
              </>
            )}

            {!user && (
              <>
                <Link
                  href="/auth/login"
                  className="flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors text-ink hover:text-dusk-blue hover:bg-grape-soda/20"
                >
                  Login
                </Link>

                <Link
                  href="/auth/sign-up"
                  className="flex items-center gap-2 px-2 lg:px-4 py-2 rounded-md text-sm font-medium transition-colors bg-pacific-blue text-white hover:bg-dusk-blue"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
      {user && <div className="fixed top-[calc(100dvh-3.5rem-env(safe-area-inset-bottom))] bottom-0 left-0 right-0 md:hidden bg-paper border-t border-silver/40 pb-[env(safe-area-inset-bottom)] grid grid-cols-5 shadow-sm">
        {[{href:"/home",label:"Annual",Icon:Home},{href:"/months",label:"Months",Icon:Calendar},{href:"/year-overview",label:"Overview",Icon:CalendarDays},{href:"/people",label:"People",Icon:Users},{href:"/settings",label:"Account",Icon:Settings}].map(({href,label,Icon})=>{
          const active=href==="/months"?pathname.startsWith("/month"):pathname===href
          return <Link key={href} href={href} aria-current={active?"page":undefined} className={cn("min-h-14 flex flex-col items-center justify-center gap-1 text-xs",active?"text-dusk-blue bg-grape-soda/15":"text-ink")}><Icon className="w-5 h-5" aria-hidden="true"/>{label}</Link>
        })}
      </div>}
    </nav>
  )
}
