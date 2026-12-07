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

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [repeatPassword, setRepeatPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (password !== repeatPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setIsLoading(false)
      return
    }

    try {
      const supabase = createClient()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { becoming_setup: "new" },
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/home`,
        },
      })
      if (error) throw error
      router.push(data.session ? "/welcome" : "/auth/sign-up-success")
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "An error occurred"
      setError(/fetch|network|supabase.*(url|key)|failed to connect/i.test(message) ? "We couldn’t connect to Becoming. Please try again shortly." : message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthPortal title="Oh, the things you might yet become." subtitle="Every extraordinary life begins somewhere.">
        <Card className="border-0 shadow-none bg-transparent text-[#15233C]">
          <CardHeader>
            <CardTitle className="becoming-display text-4xl text-[#15233C]">Begin anywhere</CardTitle>
            <CardDescription className="text-[#15233C]">Create your Becoming account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp}>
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
                    autoComplete="new-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="min-h-12 bg-white/60 border-[#9C8B72] text-base focus-visible:ring-[#103B80]"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="repeat-password">Confirm Password</Label>
                  <Input
                    id="repeat-password"
                    autoComplete="new-password"
                    type="password"
                    required
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                    className="min-h-12 bg-white/60 border-[#9C8B72] text-base focus-visible:ring-[#103B80]"
                  />
                </div>
                {error && <p role="alert" className="text-sm text-[#A60D45]">{error}</p>}
                <Button type="submit" className="w-full min-h-12 rounded-full bg-[#FFBF00] text-[#15233C] hover:bg-[#E9AD00] font-semibold" disabled={isLoading}>
                  {isLoading ? "Creating account..." : "Create Account"}
                </Button>
              </div>
              <div className="mt-4 text-center text-sm text-[#51483D]">
                Already have an account?{" "}
                <Link href="/auth/login" className="text-[#103B80] font-semibold underline underline-offset-4">
                  Sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
    </AuthPortal>
  )
}
