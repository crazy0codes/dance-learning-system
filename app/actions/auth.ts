"use client"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { Underline } from "lucide-react"

interface AuthState {
  error?: string
  success?: boolean
  message?: string
}

// API base URL
const API_URL = process.env.BACKEND_URL || "http://localhost:8000/api/auth"

// ---------------- LOGIN ----------------
export async function login(prevState: AuthState | null, formData: FormData): Promise<AuthState> {
  try {
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const remember = formData.get("remember") === "on"

    if (!email || !password) {
      return { error: "Email and password are required" }
    }

    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include"
    })

    const data = await res.json()

    if (!res.ok) {
      return { error: data.detail || "Invalid email or password" }
    }

    localStorage.setItem("access_token", data.jwt_token)
    localStorage.setItem("user_data", JSON.stringify({ email: data.email, status: data.status }))

    // Store JWT token and user info in cookies
    // const cookieStore = await cookies()
    // cookieStore.set("access_token", data.jwt_token, {
    //   httpOnly: true,
    //   secure: false, // true in production
    //   sameSite: "lax",
    //   maxAge: remember ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    // })

    // cookieStore.set(
    //   "user-data",
    //   JSON.stringify({ email: data.email, status: data.status }),
    //   {
    //     httpOnly: true,
    //     secure: false,
    //     sameSite: "lax",
    //     maxAge: remember ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60,
    //   }
    // )

    revalidatePath("/", "layout")
    redirect("/dashboard")
  } catch (err) {
    console.error("Login error:", err)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

// ---------------- SIGNUP ----------------
export async function signup(prevState: AuthState | null, formData: FormData): Promise<AuthState> {
  try {
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    if (!email || !password || !confirmPassword) {
      return { error: "All fields are required" }
    }

    if (password !== confirmPassword) {
      return { error: "Passwords do not match" }
    }

    const res = await fetch(`${API_URL}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      return { error: data.detail || "Signup failed" }
    }

    return {
      success: true,
      message: data.message || "Account created successfully!",
    }
  } catch (err) {
    console.error("Signup error:", err)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

// ---------------- LOGOUT ----------------
export async function logout() {
  // const cookieStore = await cookies()
  // cookieStore.delete("access_token")
  // cookieStore.delete("user-data")

  localStorage.clear()

  revalidatePath("/", "layout")
  redirect("/")
}

// ---------------- GET CURRENT USER ----------------
export async function getCurrentUser() {
  // const cookieStore = await cookies()
  // const token = cookieStore.get("auth-token")?.value
  // const userData = cookieStore.get("user-data")?.value

  const token = localStorage.getItem("access_token")
  const userData = localStorage.getItem("user_data")

  if (!token || !userData) return null

  try {
    const user = JSON.parse(userData)
    return { email: user.email, status: user.status, token }
  } catch {
    return null
  }
}
