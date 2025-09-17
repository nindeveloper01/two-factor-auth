"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/auth/login-form"
import { useAuth } from "@/lib/auth"
import Link from "next/link"

export default function LoginPage() {
  const { user, getRoleBasedDashboard } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user) {
      const dashboardPath = getRoleBasedDashboard(user.role)
      router.push(dashboardPath)
    }
  }, [user, router, getRoleBasedDashboard])

  if (user) {
    return null // Redirecting
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <LoginForm />
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
