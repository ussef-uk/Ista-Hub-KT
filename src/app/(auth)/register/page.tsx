"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Settings, Mail, Lock, Eye, EyeOff, User } from "lucide-react"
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
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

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
          emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/login` : undefined,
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
        setError("Compte créé. Veuillez vérifier votre email pour confirmer.")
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
    <div className="min-h-screen flex w-full bg-white">
      {/* ── LEFT SIDE (Hero) ── */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#EEF2FF] to-[#DBEAFE] relative overflow-hidden">
        {/* Decorative Diamond Watermark (CSS only) */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/4 opacity-[0.03] pointer-events-none">
          <div className="w-96 h-96 border-[40px] border-[#1D4ED8] rotate-45 transform origin-center" />
          <div className="w-96 h-96 border-[40px] border-[#1D4ED8] rotate-45 transform origin-center absolute top-1/2 left-1/2" />
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-3 w-fit">
            <div className="w-12 h-12 rounded-xl bg-[#1D4ED8] flex items-center justify-center shadow-sm">
              <Settings className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-xl font-bold text-[#1E293B] leading-tight">ISTA</p>
              <p className="text-xs font-semibold tracking-wider text-[#64748B] uppercase">Kasba Tadla</p>
            </div>
          </Link>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-lg mt-10">
          <h1 className="text-5xl font-extrabold text-[#1E293B] tracking-tight leading-[1.1]">
            Votre Hub Académique.
          </h1>
          <p className="mt-6 text-lg text-[#64748B] leading-relaxed">
            Ressources, événements et marketplace réunis sur une seule plateforme. Conçue pour les étudiants OFPPT.
          </p>
        </div>

        {/* Stats Bar */}
        <div className="relative z-10 flex items-center gap-6 text-sm font-semibold text-[#1D4ED8] bg-white/50 backdrop-blur-sm rounded-2xl py-4 px-6 shadow-sm border border-white w-fit">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">1250+</span>
            <span className="text-[#64748B] text-xs uppercase tracking-wider">Étudiants</span>
          </div>
          <div className="w-px h-8 bg-[#1D4ED8]/20" />
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">25+</span>
            <span className="text-[#64748B] text-xs uppercase tracking-wider">Formations</span>
          </div>
          <div className="w-px h-8 bg-[#1D4ED8]/20" />
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">80+</span>
            <span className="text-[#64748B] text-xs uppercase tracking-wider">Formateurs</span>
          </div>
          <div className="w-px h-8 bg-[#1D4ED8]/20" />
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">20+</span>
            <span className="text-[#64748B] text-xs uppercase tracking-wider">Partenaires</span>
          </div>
        </div>
      </div>

      {/* ── RIGHT SIDE (Auth Form) ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-white relative">
        <div className="w-full max-w-[440px] bg-white rounded-3xl lg:shadow-none shadow-sm lg:p-0 p-8 lg:border-none border border-[#E2E8F0] overflow-y-auto max-h-[90vh] hide-scrollbar py-4">
          
          {/* Mobile Logo (Visible only on small screens) */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] flex items-center justify-center shadow-sm">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-[#1E293B] leading-tight">ISTA</p>
              <p className="text-[10px] font-semibold tracking-wider text-[#64748B] uppercase">Kasba Tadla</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-8 border-b border-[#E2E8F0] mb-8">
            <button 
              onClick={() => router.push('/login')}
              className="pb-4 text-[15px] font-medium text-[#64748B] hover:text-[#1E293B] transition-colors"
            >
              Se connecter
            </button>
            <button className="pb-4 text-[15px] font-bold text-[#1D4ED8] border-b-2 border-[#1D4ED8]">
              Créer un compte
            </button>
          </div>

          {/* Headers */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">Rejoignez-nous</h2>
            <p className="text-[#64748B] mt-2">Créez votre compte ISTA Hub pour commencer</p>
          </div>

          <form onSubmit={handleRegister} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                Nom complet
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-[#64748B]" />
                </div>
                <input
                  id="fullName"
                  type="text"
                  required
                  placeholder="Ahmed Alaoui"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 bg-white text-[#1E293B] placeholder-[#64748B] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-[#64748B]" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="votre.email@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 bg-white text-[#1E293B] placeholder-[#64748B] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-[#64748B]" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 pl-11 pr-12 bg-white text-[#1E293B] placeholder-[#64748B] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#64748B] hover:text-[#1E293B] focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[#1E293B] mb-1.5">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-[#64748B]" />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full h-12 pl-11 pr-12 bg-white text-[#1E293B] placeholder-[#64748B] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#3B82F6] focus:ring-4 focus:ring-[#3B82F6]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#64748B] hover:text-[#1E293B] focus:outline-none"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 mt-4">
                <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-red-600 text-xs font-bold">!</span>
                </div>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#1D4ED8] hover:bg-[#1e40af] text-white font-bold text-[15px] rounded-xl transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Création en cours...</span>
                </>
              ) : (
                <>
                  <span>Créer mon compte</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

          </form>
          
          <div className="text-center mt-8 text-xs text-[#64748B]">
            En créant un compte, vous acceptez nos <Link href="#" className="underline hover:text-[#1E293B]">conditions d'utilisation</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
