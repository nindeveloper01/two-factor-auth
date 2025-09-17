// API configuration and service functions for Spring Boot backend integration
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"

// Types matching your Spring Boot DTOs
export interface RegisterRequest {
  firstname: string
  lastname: string
  email: string
  password: string
  role: "USER" | "ADMIN"
  mfaEnabled: boolean
}

export interface LoginRequest {
  email: string
  password: string
  username?: string // Some Spring Boot backends expect username instead of email
}

export interface MfaVerificationRequest {
  email: string
  code: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  secretImageUri?: string // QR code data URI from backend
  mfaEnabled: boolean
  user?: {
    id: string
    email: string
    firstname: string
    lastname: string
    role: "USER" | "ADMIN"
    mfaEnabled: boolean
  }
  mfaRequired?: boolean
}

// API service functions
export const apiService = {
  // Register user with MFA setup
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Registration failed")
    }

    return response.json()
  },

  // Initial login (email/password)
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const loginEndpoints = [
      `${API_URL}/auth/login`,
      `${API_URL}/auth/authenticate`,
      `${API_URL}/login`,
      `${API_URL}/auth/signin`,
    ]

    const loginPayloads = [
      // Standard email/password format
      {
        email: data.email,
        password: data.password,
      },
      // Username format (many Spring Boot apps expect this)
      {
        username: data.email,
        password: data.password,
      },
      // Both email and username
      {
        email: data.email,
        username: data.email,
        password: data.password,
      },
      // Spring Security default format
      {
        usernameOrEmail: data.email,
        password: data.password,
      },
    ]

    console.log("[v0] Attempting login with multiple endpoint/payload combinations")

    for (const endpoint of loginEndpoints) {
      for (const payload of loginPayloads) {
        try {
          console.log(`[v0] Trying endpoint: ${endpoint}`)
          console.log(`[v0] With payload:`, payload)

          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            credentials: "include",
            body: JSON.stringify(payload),
          })

          console.log(`[v0] Response status: ${response.status}`)
          console.log(`[v0] Response headers:`, Object.fromEntries(response.headers.entries()))

          if (response.ok) {
            const responseText = await response.text()
            console.log(`[v0] Success response text:`, responseText)

            if (!responseText) {
              throw new Error("Empty response from server")
            }

            try {
              const result = JSON.parse(responseText)
              console.log(`[v0] Success response parsed:`, result)
              return result
            } catch (e) {
              console.error(`[v0] Failed to parse response as JSON:`, e)
              throw new Error("Invalid response format from server")
            }
          } else if (response.status !== 403 && response.status !== 404) {
            // If it's not 403/404, it might be a different error worth investigating
            const errorText = await response.text()
            console.log(`[v0] Non-403/404 error response:`, errorText)
            throw new Error(`Login failed: ${response.status} - ${errorText}`)
          }

          // Continue to next combination if 403/404
          console.log(`[v0] Got ${response.status}, trying next combination...`)
        } catch (error) {
          if (error instanceof TypeError && error.message.includes("fetch")) {
            console.log(`[v0] Network error with ${endpoint}, trying next...`)
            continue
          }
          // If it's not a network error, re-throw
          if (!(error instanceof Error) || !error.message.includes("Login failed:")) {
            console.log(`[v0] Unexpected error with ${endpoint}:`, error)
            continue
          }
          throw error
        }
      }
    }

    throw new Error(
      "Login failed: Unable to authenticate with any supported endpoint format. Please check your backend configuration.",
    )
  },

  // Verify MFA code during registration
  verifyMfaSetup: async (data: MfaVerificationRequest): Promise<AuthResponse> => {
    console.log(`[v0] Calling MFA setup verification API:`, data)

    const response = await fetch(`${API_URL}/auth/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        code: data.code,
        type: "setup", // Add type to distinguish setup vs login
      }),
    })

    console.log(`[v0] MFA setup API response status:`, response.status)
    console.log(`[v0] MFA setup API response headers:`, Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[v0] MFA setup API error response:`, errorText)
      try {
        const error = JSON.parse(errorText)
        throw new Error(error.message || "MFA verification failed")
      } catch {
        throw new Error(`MFA verification failed: ${response.status} ${response.statusText}`)
      }
    }

    const result = await response.json()
    console.log(`[v0] MFA setup API success response:`, result)
    return result
  },

  // Verify MFA code during login
  verifyMfaLogin: async (data: MfaVerificationRequest): Promise<AuthResponse> => {
    console.log(`[v0] Calling MFA login verification API:`, data)

    const response = await fetch(`${API_URL}/auth/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        code: data.code,
        type: "login", // Add type to distinguish setup vs login
      }),
    })

    console.log(`[v0] MFA login API response status:`, response.status)
    console.log(`[v0] MFA login API response headers:`, Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[v0] MFA login API error response:`, errorText)
      try {
        const error = JSON.parse(errorText)
        throw new Error(error.message || "MFA verification failed")
      } catch {
        throw new Error(`MFA verification failed: ${response.status} ${response.statusText}`)
      }
    }

    const result = await response.json()
    console.log(`[v0] MFA login API success response:`, result)
    return result
  },

  // Get user profile (with JWT token)
  getProfile: async (token: string) => {
    const profileEndpoints = [
      `${API_URL}/auth/profile`,
      `${API_URL}/user/profile`,
      `${API_URL}/profile`,
      `${API_URL}/auth/me`,
      `${API_URL}/user/me`,
      `${API_URL}/me`,
    ]

    console.log("[v0] Attempting to fetch profile with token:", token ? "present" : "missing")

    for (const endpoint of profileEndpoints) {
      try {
        console.log(`[v0] Trying profile endpoint: ${endpoint}`)

        const response = await fetch(endpoint, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })

        console.log(`[v0] Profile endpoint ${endpoint} response status:`, response.status)

        if (response.ok) {
          const data = await response.json()
          console.log(`[v0] Profile data received from ${endpoint}:`, data)
          return data
        } else if (response.status === 401) {
          // Token is invalid, don't try other endpoints
          throw new Error("Invalid or expired token")
        } else if (response.status !== 403 && response.status !== 404) {
          // If it's not 403/404, it might be a different error worth investigating
          const errorText = await response.text()
          console.log(`[v0] Profile endpoint ${endpoint} error:`, errorText)
        }

        console.log(`[v0] Profile endpoint ${endpoint} failed with ${response.status}, trying next...`)
      } catch (error) {
        if (error instanceof Error && error.message === "Invalid or expired token") {
          throw error
        }
        console.log(`[v0] Profile endpoint ${endpoint} network error:`, error)
        continue
      }
    }

    throw new Error("Failed to fetch profile from any endpoint")
  },
}

// Token management utilities
export const tokenService = {
  setToken: (token: string) => {
    localStorage.setItem("auth_token", token)
  },

  getToken: (): string | null => {
    return localStorage.getItem("auth_token")
  },

  removeToken: () => {
    localStorage.removeItem("auth_token")
  },
}
