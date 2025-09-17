"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useAuth } from "@/lib/auth"
import { Loader2 } from "lucide-react"
import { MfaSetup } from "./mfa-setup"
import { useToast } from "@/hooks/use-toast"

export function RegisterForm() {
  const [firstname, setFirstname] = useState("")
  const [lastname, setLastname] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"USER" | "ADMIN">("USER")
  const [mfaEnabled, setMfaEnabled] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState<"register" | "mfa-setup">("register")
  const [qrCodeUrl, setQrCodeUrl] = useState("")
  const [mfaSecret, setMfaSecret] = useState("") // Added secret state to store MFA secret from backend
  const { register, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }

    const result = await register({
      firstname,
      lastname,
      email,
      password,
      role,
      mfaEnabled,
    })

    if (result.success) {
      if (result.mfaRequired && result.qrCodeUrl) {
        setQrCodeUrl(result.qrCodeUrl)
        setMfaSecret(result.secret || "")
        setStep("mfa-setup")
      } else {
        toast({
          title: "Registration Successful!",
          description: "Welcome! Redirecting to your dashboard...",
        })

        setTimeout(() => {
          const dashboardPath = role === "ADMIN" ? "/admin/dashboard" : "/dashboard"
          router.push(dashboardPath)
        }, 1500)
      }
    } else {
      setError("Registration failed. Please try again.")
    }
  }

  const handleMfaComplete = (success: boolean) => {
    if (success) {
      toast({
        title: "Registration Successful!",
        description: "Your account has been created and MFA is now enabled.",
      })

      setTimeout(() => {
        const dashboardPath = role === "ADMIN" ? "/admin/dashboard" : "/dashboard"
        router.push(dashboardPath)
      }, 1500)
    } else {
      setError("MFA setup failed. Please try again.")
      setStep("register")
    }
  }

  const handleMfaBack = () => {
    setStep("register")
  }

  if (step === "mfa-setup") {
    return (
      <MfaSetup
        email={email}
        qrCodeUrl={qrCodeUrl}
        secret={mfaSecret}
        onComplete={handleMfaComplete}
        onBack={handleMfaBack}
      />
    ) // Pass the secret to MFA setup component
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
        <CardDescription>Sign up for a new account</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstname">First Name</Label>
              <Input
                id="firstname"
                type="text"
                placeholder="John"
                value={firstname}
                onChange={(e) => setFirstname(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastname">Last Name</Label>
              <Input
                id="lastname"
                type="text"
                placeholder="Doe"
                value={lastname}
                onChange={(e) => setLastname(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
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
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <Select value={role} onValueChange={(value: "USER" | "ADMIN") => setRole(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">User</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="mfa" checked={mfaEnabled} onCheckedChange={(checked) => setMfaEnabled(checked as boolean)} />
            <Label
              htmlFor="mfa"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Enable Multi-Factor Authentication (MFA)
            </Label>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Account
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
