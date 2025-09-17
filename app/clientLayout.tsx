"use client"

import type React from "react"

import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { AuthProvider } from "@/lib/auth"
import { Sidebar } from "@/components/layout/sidebar"
import { useAuth } from "@/lib/auth"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background">
      <Suspense fallback={null}>
        <ConditionalSidebar />
      </Suspense>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  )
}

function ConditionalSidebar() {
  const { user } = useAuth()
  const searchParams = useSearchParams()

  if (!user) return null

  return <Sidebar />
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <AuthProvider>
          <DashboardLayout>{children}</DashboardLayout>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
