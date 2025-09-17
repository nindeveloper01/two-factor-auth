"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Shield } from "lucide-react"
import { useAuth } from "@/lib/auth"

interface MfaVerificationProps {
  email: string
  type?: "login" | "setup"
  onComplete: (success: boolean, userRole?: "USER" | "ADMIN") => void
  onBack: () => void
}

export function MfaVerification({ email, type = "login", onComplete, onBack }: MfaVerificationProps) {
  const [verificationCode, setVerificationCode] = useState("")
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState("")
  const { verifyMfa } = useAuth()

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsVerifying(true)

    try {
      const result = await verifyMfa(email, verificationCode, type)

      if (result.success) {
        onComplete(true, result.userRole)
      } else {
        setError("Invalid verification code. Please check your authenticator app and try again.")
      }
    } catch (error) {
      console.error("MFA Verification error:", error)
      setError("Verification failed. Please try again.")
    }

    setIsVerifying(false)
  }

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6)
    setVerificationCode(value)
    setError("") // Clear error when user types
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Two-Factor Authentication</CardTitle>
        <CardDescription>
          {type === "setup"
            ? "Enter the 6-digit code from your authenticator app to complete setup"
            : "Enter the 6-digit code from your authenticator app"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Verification Code</Label>
            <Input
              id="code"
              type="text"
              placeholder="000000"
              value={verificationCode}
              onChange={handleCodeChange}
              maxLength={6}
              className="text-center text-2xl tracking-widest font-mono"
              required
              autoComplete="one-time-code"
              autoFocus
            />
            <p className="text-xs text-muted-foreground text-center">
              Enter the current 6-digit code from your authenticator app
            </p>
          </div>

          <div className="text-sm text-muted-foreground text-center">
            <p>
              Signed in as: <span className="font-medium">{email}</span>
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex space-x-2">
            <Button type="button" variant="outline" onClick={onBack} className="flex-1 bg-transparent">
              Back
            </Button>
            <Button type="submit" disabled={isVerifying || verificationCode.length !== 6} className="flex-1">
              {isVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {type === "setup" ? "Complete Setup" : "Verify"}
            </Button>
          </div>
        </form>

        <div className="mt-4 text-xs text-muted-foreground text-center">
          <p>
            API: {process.env.NEXT_PUBLIC_API_URL}/auth/verify-mfa-{type}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
