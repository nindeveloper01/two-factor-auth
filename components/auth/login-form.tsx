"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/lib/auth"
import { Loader2 } from "lucide-react"
import { MfaVerification } from "./mfa-verification"
import { useToast } from "@/hooks/use-toast"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [step, setStep] = useState<"login" | "mfa-verification">("login")
  const { login, isLoading, getRoleBasedDashboard, user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Please enter both email and password")
      return
    }

    console.log("[v0] Starting login process")
    const result = await login(email, password)
    console.log("[v0] Login result:", result)

    if (result.success) {
      if (result.mfaRequired) {
        console.log("[v0] MFA required, switching to MFA verification")
        setStep("mfa-verification")
      } else {
        console.log("[v0] Login successful without MFA")
        toast({
          title: "Login Successful!",
          description: "Welcome back! Redirecting to your dashboard...",
        })

        setTimeout(() => {
          let userRole = result.userRole
          if (!userRole && user?.role) {
            userRole = user.role
            console.log("[v0] Using role from user state:", userRole)
          }
          if (!userRole) {
            userRole = "USER"
            console.log("[v0] No role found, defaulting to USER")
          }

          console.log("[v0] Final user role for redirect:", userRole)
          const dashboardPath = getRoleBasedDashboard(userRole)
          console.log("[v0] Redirecting to dashboard:", dashboardPath)

          window.location.href = dashboardPath
        }, 500) // Reduced delay for faster redirect
      }
    } else {
      console.log("[v0] Login failed:", result.error)
      setError(result.error || "Invalid email or password")
    }
  }

  const handleMfaComplete = (success: boolean, userRole?: "USER" | "ADMIN") => {
    console.log("[v0] MFA completion callback:", { success, userRole })

    if (success) {
      toast({
        title: "Login Successful!",
        description: "Welcome back! Redirecting to your dashboard...",
      })

      setTimeout(() => {
        let finalUserRole = userRole

        if (!finalUserRole && user?.role) {
          finalUserRole = user.role
          console.log("[v0] Using role from user state:", finalUserRole)
        }

        if (!finalUserRole) {
          finalUserRole = "USER"
          console.log("[v0] No role found, defaulting to USER")
        }

        const dashboardPath = getRoleBasedDashboard(finalUserRole)
        console.log("[v0] Redirecting to dashboard:", dashboardPath)

        window.location.href = dashboardPath
      }, 500) // Reduced delay for faster redirect
    } else {
      setError("Verification failed. Please try again.")
      setStep("login")
    }
  }

  const handleMfaBack = () => {
    setStep("login")
  }

  if (step === "mfa-verification") {
    return <MfaVerification email={email} type="login" onComplete={handleMfaComplete} onBack={handleMfaBack} />
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Sign In</CardTitle>
        <CardDescription>Enter your credentials to access your account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
        <div className="mt-4 text-sm text-muted-foreground text-center">
          <p>Connect to your Spring Boot backend at:</p>
          <p className="font-mono text-xs">NEXT_PUBLIC_API_URL=http://localhost:8080/api</p>
        </div>
      </CardContent>
    </Card>
  )
}
