"use client"

import type React from "react"

import { useRole } from "@/lib/auth"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShieldX } from "lucide-react"

interface RoleGuardProps {
  children: React.ReactNode
  requiredRole: "ADMIN" | "USER"
  fallback?: React.ReactNode
}

export function RoleGuard({ children, requiredRole, fallback }: RoleGuardProps) {
  const hasRequiredRole = useRole(requiredRole)

  if (!hasRequiredRole) {
    return (
      fallback || (
        <Alert variant="destructive">
          <ShieldX className="h-4 w-4" />
          <AlertDescription>
            You don't have permission to access this content. Required role: {requiredRole}
          </AlertDescription>
        </Alert>
      )
    )
  }

  return <>{children}</>
}
