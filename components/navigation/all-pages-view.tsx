"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth"
import { Home, LogIn, UserPlus, LayoutDashboard, User, Settings, Shield, Users, Lock, Globe } from "lucide-react"

interface PageRoute {
  path: string
  title: string
  description: string
  icon: React.ReactNode
  access: "public" | "user" | "admin"
  status: "available" | "protected" | "current"
}

export default function AllPagesView() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [currentPath, setCurrentPath] = useState(typeof window !== "undefined" ? window.location.pathname : "/")

  const routes: PageRoute[] = [
    {
      path: "/",
      title: "Home",
      description: "Landing page - redirects to login",
      icon: <Home className="h-4 w-4" />,
      access: "public",
      status: "available",
    },
    {
      path: "/login",
      title: "Login",
      description: "User authentication and sign in",
      icon: <LogIn className="h-4 w-4" />,
      access: "public",
      status: "available",
    },
    {
      path: "/register",
      title: "Register",
      description: "Create new user account",
      icon: <UserPlus className="h-4 w-4" />,
      access: "public",
      status: "available",
    },
    {
      path: "/dashboard",
      title: "Dashboard",
      description: "Main user dashboard with stats and activity",
      icon: <LayoutDashboard className="h-4 w-4" />,
      access: "user",
      status: user ? "available" : "protected",
    },
    {
      path: "/profile",
      title: "Profile",
      description: "User profile management and settings",
      icon: <User className="h-4 w-4" />,
      access: "user",
      status: user ? "available" : "protected",
    },
    {
      path: "/settings",
      title: "Settings",
      description: "User preferences and configuration",
      icon: <Settings className="h-4 w-4" />,
      access: "user",
      status: user ? "available" : "protected",
    },
    {
      path: "/admin/dashboard",
      title: "Admin Dashboard",
      description: "Administrative dashboard and system management",
      icon: <Shield className="h-4 w-4" />,
      access: "admin",
      status: user?.role === "ADMIN" ? "available" : "protected",
    },
    {
      path: "/admin/users",
      title: "User Management",
      description: "Manage users, roles, and permissions",
      icon: <Users className="h-4 w-4" />,
      access: "admin",
      status: user?.role === "ADMIN" ? "available" : "protected",
    },
  ]

  const handleNavigate = (path: string, status: string) => {
    if (status === "protected") {
      alert("Access denied. Please log in with appropriate permissions.")
      return
    }
    setCurrentPath(path)
    router.push(path)
  }

  const getAccessBadgeColor = (access: string) => {
    switch (access) {
      case "public":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "user":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "admin":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available":
        return <Globe className="h-3 w-3 text-green-600" />
      case "protected":
        return <Lock className="h-3 w-3 text-red-600" />
      case "current":
        return <div className="h-3 w-3 bg-blue-600 rounded-full" />
      default:
        return null
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">All Pages</h1>
          <p className="text-muted-foreground mt-2">Complete overview of all routes in the Angular Admin Dashboard</p>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                Logged in as {user.role}
              </Badge>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
              Not logged in
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {routes.map((route) => (
          <Card
            key={route.path}
            className={`cursor-pointer transition-all hover:shadow-md ${
              currentPath === route.path ? "ring-2 ring-primary" : ""
            } ${route.status === "protected" ? "opacity-60" : ""}`}
            onClick={() => handleNavigate(route.path, route.status)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {route.icon}
                  <CardTitle className="text-lg">{route.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(route.status)}
                  <Badge variant="secondary" className={`text-xs ${getAccessBadgeColor(route.access)}`}>
                    {route.access}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm mb-3">{route.description}</CardDescription>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <code className="bg-muted px-2 py-1 rounded text-xs">{route.path}</code>
                <span className="capitalize font-medium">{route.status}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Legend</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-green-600" />
            <span>Available - You can access this page</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-red-600" />
            <span>Protected - Login required</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 bg-blue-600 rounded-full" />
            <span>Current - You are here</span>
          </div>
        </div>
      </div>
    </div>
  )
}
