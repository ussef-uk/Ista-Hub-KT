"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"

interface CheckoutItem {
  id: string
}

interface CheckoutResponse {
  error?: string
  owned?: boolean
  url?: string
}

// ---------- AUTH CHECK ----------
export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) {
    throw new Error("User not authenticated")
  }

  return data.user
}

// ---------- LOGIN ----------
export const login = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) throw new Error(error.message)
}

// ---------- HOOK ----------
export const useMarketplace = () => {
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleCheckout = async (item: CheckoutItem) => {
    try {
      setLoadingId(item.id)

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.access_token) {
        throw new Error("User not authenticated")
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ itemId: item.id }),
      })

      const data = (await res.json()) as CheckoutResponse
      if (!res.ok) {
        throw new Error(data.error || "Checkout failed")
      }

      if (data.url) {
        window.location.href = data.url
      }

      return data
    } catch (err) {
      console.error("Checkout Request Error:", err)
      throw err
    } finally {
      setLoadingId(null)
    }
  }

  return { handleCheckout, loadingId }
}
