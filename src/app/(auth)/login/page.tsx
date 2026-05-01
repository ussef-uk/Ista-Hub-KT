"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Settings, Mail, Lock, Eye, EyeOff, CheckSquare } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

const supabase = createClient()

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    setError("")
    setLoading(true)

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (authError) {
        setError(authError.message)
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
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
        <div className="w-full max-w-[440px] bg-white rounded-3xl lg:shadow-none shadow-sm lg:p-0 p-8 lg:border-none border border-[#E2E8F0]">
          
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
          <div className="flex gap-8 border-b border-[#E2E8F0] mb-10">
            <button className="pb-4 text-[15px] font-bold text-[#1D4ED8] border-b-2 border-[#1D4ED8]">
              Se connecter
            </button>
            <button 
              onClick={() => router.push('/register')}
              className="pb-4 text-[15px] font-medium text-[#64748B] hover:text-[#1E293B] transition-colors"
            >
              Créer un compte
            </button>
          </div>

          {/* Headers */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">Bienvenue !</h2>
            <p className="text-[#64748B] mt-2">Connectez-vous à votre espace ISTA Hub</p>
          </div>

          <form onSubmit={handleLogin} noValidate className="space-y-5">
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

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${rememberMe ? 'bg-[#1D4ED8] border-[#1D4ED8]' : 'bg-white border-[#E2E8F0] group-hover:border-[#3B82F6]'}`}>
                  {rememberMe && <CheckSquare className="h-3.5 w-3.5 text-white" />}
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="text-sm text-[#64748B] group-hover:text-[#1E293B] transition-colors">
                  Se souvenir de moi
                </span>
              </label>
              
              <Link href="#" className="text-sm font-semibold text-[#1D4ED8] hover:text-[#3B82F6] transition-colors">
                Mot de passe oublié ?
              </Link>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3">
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
              className="w-full h-12 bg-[#1D4ED8] hover:bg-[#1e40af] text-white font-bold text-[15px] rounded-xl transition-all shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Connexion en cours...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>
            
            {/* Google / Microsoft placeholders */}
            <div className="pt-6 mt-6 border-t border-[#E2E8F0] relative">
              <div className="absolute left-1/2 -top-3 -translate-x-1/2 bg-white px-4 text-xs font-medium text-[#64748B]">
                ou continuer avec
              </div>
              <div className="flex gap-4">
                <button type="button" className="flex-1 h-11 bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-xl flex items-center justify-center gap-2 font-medium text-sm text-[#1E293B] transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </button>
                <button type="button" className="flex-1 h-11 bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] rounded-xl flex items-center justify-center gap-2 font-medium text-sm text-[#1E293B] transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#F25022" d="M11.4 24H0V12.6h11.4V24z"/><path fill="#7FBA00" d="M24 24H12.6V12.6H24V24z"/><path fill="#00A4EF" d="M11.4 11.4H0V0h11.4v11.4z"/><path fill="#FFB900" d="M24 11.4H12.6V0H24v11.4z"/></svg>
                  Microsoft
                </button>
              </div>
            </div>

          </form>
          
          <div className="text-center mt-12 text-xs text-[#64748B]">
            © 2026 ISTA Kasba Tadla. Tous droits réservés.
          </div>
        </div>
      </div>
    </div>
  )
}
