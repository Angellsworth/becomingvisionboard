"use client"

import type React from "react"
import { AuthPortal } from "@/components/auth-portal"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) throw error
      router.push("/home")
      router.refresh()
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An error occurred"
      setError(/fetch|network|supabase.*(url|key)|failed to connect/i.test(message) ? "We couldn’t connect to Becoming. Please try again shortly." : /email not confirmed/i.test(message) ? "Your email still needs confirmation. Request another link below." : /invalid login credentials/i.test(message) ? "That email and password did not match. Check your details or reset your password." : "Unable to sign in. Check your details and try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthPortal title="Ah, you've found your way back." subtitle="There is still so much life to live.">
        <Card className="border-0 shadow-none bg-transparent text-[#15233C]">
          <CardHeader>
            <CardTitle className="becoming-display text-4xl text-[#15233C]">Welcome back</CardTitle>
            <CardDescription className="text-[#15233C]">Sign in to your account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    autoComplete="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="min-h-12 bg-white/60 border-[#9C8B72] text-base focus-visible:ring-[#103B80]"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    autoComplete="current-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-12 bg-white/60 border-[#9C8B72] text-base focus-visible:ring-[#103B80]"
                  />
                </div>
                <div className="flex flex-wrap gap-3"><Link href="/auth/forgot-password" className="text-sm underline text-[#103B80]">Forgot your password?</Link><Link href="/auth/sign-up-success" className="text-sm underline text-[#103B80]">Resend confirmation email</Link></div>
                {error && <p role="alert" className="text-sm text-[#A60D45]">{error}</p>}
                <Button type="submit" className="w-full min-h-12 rounded-full bg-[#FFBF00] text-[#15233C] hover:bg-[#E9AD00] font-semibold" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm text-[#51483D]">
                Don&apos;t have an account?{" "}
                <Link href="/auth/sign-up" className="text-[#103B80] font-semibold underline underline-offset-4">
                  Sign up
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
    </AuthPortal>
  )
}
