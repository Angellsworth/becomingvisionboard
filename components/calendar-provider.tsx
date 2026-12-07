"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

type Calendar = { today: Date; year: number; selectedYear: number | null; selectYear: (year: number | null) => void }
const CalendarContext = createContext<Calendar | null>(null)

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [today, setToday] = useState<Date | null>(null)
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const selectYear = (year: number | null) => {
    setSelectedYear(year)
    try {
      if (year === null) sessionStorage.removeItem("becoming:selected-year")
      else sessionStorage.setItem("becoming:selected-year", String(year))
    } catch { /* Storage may be unavailable. */ }
  }
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("becoming:selected-year")
      if (saved && /^\d{4}$/.test(saved) && Number(saved) >= 1900 && Number(saved) <= 9999) setSelectedYear(Number(saved))
    } catch { /* Follow the current year when storage is unavailable. */ }
    const refresh = () => {
      const now = new Date()
      setToday(previous => previous && previous.getFullYear() === now.getFullYear() && previous.getMonth() === now.getMonth() && previous.getDate() === now.getDate() ? previous : now)
    }
    refresh()
    const timer = window.setInterval(refresh, 1000)
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [])
  if (!today) return null
  return <CalendarContext.Provider value={{ today, year: selectedYear ?? today.getFullYear(), selectedYear, selectYear }}>{children}</CalendarContext.Provider>
}

export function useCalendar() {
  const calendar = useContext(CalendarContext)
  if (!calendar) throw new Error("CalendarProvider is required")
  return calendar
}

export function CurrentYear() {
  const { today } = useCalendar()
  return <>{today.getFullYear()}</>
}
