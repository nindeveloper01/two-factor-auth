"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useRole } from "@/lib/auth"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: "USER" | "ADMIN"
  redirectTo?: string
}

export function ProtectedRoute({ children, requiredRole = "USER", redirectTo = "/login" }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth()
  const hasRequiredRole = useRole(requiredRole)
  const router = useRouter()

  useEffect(() => {
    console.log(
      "[v0] ProtectedRoute check - isLoading:",
      isLoading,
      "user:",
      !!user,
      "hasRequiredRole:",
      hasRequiredRole,
    )

    if (!isLoading) {
      if (!user) {
        console.log("[v0] No user found, redirecting to:", redirectTo)
        router.push(redirectTo)
      } else if (!hasRequiredRole) {
        const dashboardPath = user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"
        console.log("[v0] User lacks required role, redirecting to:", dashboardPath)
        router.push(dashboardPath)
      } else {
        console.log("[v0] User authenticated and authorized, showing content")
      }
    }
  }, [user, isLoading, hasRequiredRole, router, redirectTo])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !hasRequiredRole) {
    return null // Redirecting
  }

  return <>{children}</>
}
