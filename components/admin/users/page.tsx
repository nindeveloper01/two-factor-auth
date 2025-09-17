"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useRole } from "@/lib/auth"
import { Header } from "@/components/layout/header"
import { UserTable } from "@/components/admin/user-table"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function UserManagementPage() {
  const { user, isLoading } = useAuth()
  const isAdmin = useRole("ADMIN")
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login")
    } else if (!isLoading && user && !isAdmin) {
      router.push("/dashboard")
    }
  }, [user, isLoading, isAdmin, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !isAdmin) {
    return null // Redirecting
  }

  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div className="min-h-screen bg-background">
        <Header />
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">User Management</h1>
              <p className="text-muted-foreground">
                Manage user accounts, roles, and permissions across your organization.
              </p>
            </div>

            <UserTable />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
