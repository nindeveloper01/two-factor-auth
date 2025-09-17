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
}

export interface MfaVerificationRequest {
  email: string
  code: string
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    firstname: string
    lastname: string
    role: string
    mfaEnabled: boolean
  }
  mfaRequired?: boolean
  qrCodeUrl?: string
}

export interface User {
  id: string
  email: string
  name: string
  role: "ADMIN" | "USER"
  avatar?: string
  mfaEnabled?: boolean
}
