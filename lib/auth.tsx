"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { apiService, tokenService, type AuthResponse } from "./api"

export interface User {
  id: string
  email: string
  name: string
  role: "USER" | "ADMIN"
  avatar?: string
  mfaEnabled?: boolean
}

interface AuthContextType {
  user: User | null
  login: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; mfaRequired?: boolean; error?: string; userRole?: "USER" | "ADMIN" }>
  register: (data: any) => Promise<{
    success: boolean
    qrCodeUrl?: string
    mfaRequired?: boolean
    secret?: string
    userRole?: "USER" | "ADMIN"
  }>
  verifyMfa: (
    email: string,
    code: string,
    type: "login" | "setup",
  ) => Promise<{ success: boolean; userRole?: "USER" | "ADMIN" }>
  logout: () => void
  isLoading: boolean
  getRoleBasedDashboard: (role: "USER" | "ADMIN") => string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const setCookie = (name: string, value: string, days = 7) => {
    const expires = new Date()
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`
  }

  const removeCookie = (name: string) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`
  }

  useEffect(() => {
    const token = tokenService.getToken()
    const storedUser = localStorage.getItem("user")

    console.log("[v0] Auth initialization - token:", !!token, "storedUser:", !!storedUser)

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        console.log("[v0] Restoring user from localStorage:", parsedUser)
        setUser(parsedUser)
        setCookie("auth-token", token)
        setCookie("user-role", parsedUser.role)
      } catch (error) {
        console.error("[v0] Failed to parse stored user data:", error)
        tokenService.removeToken()
        localStorage.removeItem("user")
        removeCookie("auth-token")
        removeCookie("user-role")
      }
    } else {
      console.log("[v0] No stored auth data found")
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      console.log("[v0] Login attempt for email:", email)
      const response = await apiService.login({ email, password })
      console.log("[v0] Login response received:", response)

      if (response.mfaRequired || response.mfaEnabled) {
        console.log("[v0] MFA required for login")
        setIsLoading(false)
        return { success: true, mfaRequired: true }
      }

      // If no MFA required, complete login
      console.log("[v0] Login successful, handling auth success")
      handleAuthSuccess(response)
      setIsLoading(false)
      return { success: true, userRole: response.user?.role as "USER" | "ADMIN" }
    } catch (error) {
      console.error("[v0] Login failed:", error)
      setIsLoading(false)
      return { success: false, error: error instanceof Error ? error.message : "Login failed" }
    }
  }

  const register = async (data: any) => {
    setIsLoading(true)
    try {
      console.log("[v0] Registration request:", data)
      const response = await apiService.register({
        firstname: data.firstname,
        lastname: data.lastname,
        email: data.email,
        password: data.password,
        role: data.role,
        mfaEnabled: data.mfaEnabled,
      })

      console.log("[v0] Registration response:", response)

      if (data.mfaEnabled && response.mfaEnabled) {
        setIsLoading(false)
        const qrCodeUrl =
          response.secretImageUri ||
          `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/${encodeURIComponent(data.email)}?secret=JBSWY3DPEHPK3PXP&issuer=AdminDashboard`

        console.log("[v0] MFA setup required with QR code:", qrCodeUrl)
        return { success: true, qrCodeUrl, mfaRequired: true, userRole: data.role }
      }

      if (response.accessToken) {
        handleAuthSuccess(response)
      }
      setIsLoading(false)
      return { success: true, userRole: data.role }
    } catch (error) {
      console.error("Registration failed:", error)
      setIsLoading(false)
      return { success: false }
    }
  }

  const verifyMfa = async (
    email: string,
    code: string,
    type: "login" | "setup",
  ): Promise<{ success: boolean; userRole?: "USER" | "ADMIN" }> => {
    setIsLoading(true)
    try {
      console.log(`[v0] MFA verification starting:`)
      console.log(`[v0] - Type: ${type}`)
      console.log(`[v0] - Email: ${email}`)
      console.log(`[v0] - Code: ${code}`)

      // Validate code format before API call
      if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
        console.error(`[v0] Invalid code format: ${code}`)
        setIsLoading(false)
        return { success: false }
      }

      const response =
        type === "setup"
          ? await apiService.verifyMfaSetup({ email, code })
          : await apiService.verifyMfaLogin({ email, code })

      console.log(`[v0] MFA verification response:`, response)
      console.log(`[v0] Response keys:`, Object.keys(response))
      console.log(`[v0] Response.user:`, response.user)
      console.log(`[v0] Response.user keys:`, response.user ? Object.keys(response.user) : "no user object")

      if (response && response.accessToken) {
        console.log(`[v0] MFA verification successful, handling auth success`)
        handleAuthSuccess(response)

        let userRole: "USER" | "ADMIN" | undefined

        // Try response.user.role first (standard structure)
        if (response.user?.role) {
          userRole = response.user.role as "USER" | "ADMIN"
          console.log(`[v0] Found user role in response.user.role: ${userRole}`)
        }
        // Try response.role as fallback
        else if ((response as any).role) {
          userRole = (response as any).role as "USER" | "ADMIN"
          console.log(`[v0] Found user role in response.role: ${userRole}`)
        }
        // Try getting from the user state that was just set
        else if (user?.role) {
          userRole = user.role
          console.log(`[v0] Found user role in current user state: ${userRole}`)
        }
        // Default fallback to USER if we can't determine the role
        else {
          userRole = "USER"
          console.log(`[v0] No role found, defaulting to USER`)
        }

        console.log(`[v0] Final user role for redirect: ${userRole}`)

        setIsLoading(false)
        return { success: true, userRole }
      } else {
        console.error(`[v0] Invalid response structure - missing accessToken:`, response)
        setIsLoading(false)
        return { success: false }
      }
    } catch (error) {
      console.error(`[v0] MFA verification failed:`, error)
      setIsLoading(false)
      return { success: false }
    }
  }

  const handleAuthSuccess = (response: AuthResponse) => {
    console.log("[v0] Handling auth success with response:", response)

    if (!response.accessToken && !response.mfaEnabled && !response.mfaRequired) {
      console.error("[v0] Invalid auth response - missing accessToken:", response)
      return
    }

    if (response.accessToken) {
      console.log("[v0] Setting token:", response.accessToken)
      tokenService.setToken(response.accessToken)
      setCookie("auth-token", response.accessToken)

      if (response.user) {
        const userData: User = {
          id: response.user.id,
          email: response.user.email,
          name: `${response.user.firstname} ${response.user.lastname}`,
          role: response.user.role as "USER" | "ADMIN",
          mfaEnabled: response.user.mfaEnabled,
        }
        console.log("[v0] Setting user data:", userData)
        setUser(userData)
        localStorage.setItem("user", JSON.stringify(userData))
        setCookie("user-role", userData.role)
      } else {
        console.error("[v0] No user data in response:", response)
      }
    }
  }

  const logout = () => {
    setUser(null)
    tokenService.removeToken()
    localStorage.removeItem("user")
    removeCookie("auth-token")
    removeCookie("user-role")
  }

  const getRoleBasedDashboard = (role: "USER" | "ADMIN") => {
    return role === "ADMIN" ? "/admin/dashboard" : "/dashboard"
  }

  return (
    <AuthContext.Provider value={{ user, login, register, verifyMfa, logout, isLoading, getRoleBasedDashboard }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

// Role-based access control hook
export function useRole(requiredRole: "USER" | "ADMIN") {
  const { user } = useAuth()

  if (!user) return false
  if (requiredRole === "USER") return true
  if (requiredRole === "ADMIN") return user.role === "ADMIN"

  return false
}
