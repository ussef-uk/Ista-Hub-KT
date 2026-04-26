"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"

const supabase = createClient()
export default function RegisterPage() {
  const router = useRouter()

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("submit triggered")
    setError("")

    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas")
      return
    }

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères")
      return
    }

    setLoading(true)

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })

      if (authError) {
        console.error("Signup error:", authError.message)
        setError(authError.message)
        setLoading(false)
        return
      }

      if (data.user?.id) {
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName.trim(),
          role: "student",
        })

        if (profileError) {
          console.error("Profile upsert error:", profileError.message)
        }
      }

      if (data.session) {
        router.push("/dashboard")
        router.refresh()
      } else {
        setError("Account created. Check your email to confirm.")
        router.push("/login")
      }
    } catch (err) {
      console.error("Signup error:", err)
      setError(err instanceof Error ? err.message : "Signup failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="text-center mb-6">
        <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight">
          Créer un compte
        </h1>
        <p className="text-[13px] text-[#64748B] mt-1.5">
          Rejoignez la communauté ISTA Hub
        </p>
      </div>

      <form onSubmit={handleRegister} noValidate className="space-y-4">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold text-[#334155] mb-1.5">
            Nom complet
          </label>
          <input
            id="reg-name"
            type="text"
            required
            placeholder="Ahmed Alaoui"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-md border border-[#E2E8F0] outline-none transition-all duration-200 focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold text-[#334155] mb-1.5">
            Adresse email
          </label>
          <input
            id="reg-email"
            type="email"
            required
            placeholder="vous@exemple.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-md border border-[#E2E8F0] outline-none transition-all duration-200 focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold text-[#334155] mb-1.5">
            Mot de passe
          </label>
          <input
            id="reg-password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-md border border-[#E2E8F0] outline-none transition-all duration-200 focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
          />
        </div>

        <div>
          <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#334155] mb-1.5">
            Confirmer le mot de passe
          </label>
          <input
            id="reg-confirm"
            type="password"
            required
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-md border border-[#E2E8F0] outline-none transition-all duration-200 focus:border-[#38BDF8] focus:ring-2 focus:ring-[#38BDF8]/25"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2.5">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </div>
        )}

        <button
          type="submit"
          onClick={() => console.log("button clicked")}
          disabled={loading}
          className="w-full h-11 text-white text-sm font-semibold rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:scale-[1.01] active:scale-[0.98]"
          style={{ background: "linear-gradient(135deg, #38BDF8 0%, #0EA5E9 100%)" }}
        >
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Création…
            </span>
          ) : (
            "Créer mon compte"
          )}
        </button>
      </form>

      <p className="text-center text-[13px] text-[#64748B] mt-5">
        Déjà un compte ?{" "}
        <Link href="/login" className="text-[#38BDF8] font-semibold hover:text-[#0EA5E9] transition-colors">
          Se connecter
        </Link>
      </p>
    </>
  )
}
