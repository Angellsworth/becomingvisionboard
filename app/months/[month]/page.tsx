import { notFound } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { MonthlyView } from "@/components/monthly-view"

export default async function MonthPage({ params }: { params: Promise<{ month: string }> }) {
  const { month } = await params
  if (!["january","february","march","april","may","june","july","august","september","october","november","december"].includes(month)) notFound()
  return (
    <>
      <Navigation />
      <main className="min-h-screen pt-16">
        <MonthlyView month={month} />
      </main>
    </>
  )
}
