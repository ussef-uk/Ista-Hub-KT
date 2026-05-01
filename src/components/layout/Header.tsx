"use client";
import Link from "next/link";
import Image from "next/image";
import { Search, LogOut, User, Command, Settings, Menu, X } from "lucide-react";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CommandPalette } from "@/components/command-palette";
import { useAuth } from "@/lib/auth";

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Header() {
  const pathname = usePathname();
  const isDashboard =
    pathname?.startsWith("/dashboard") || pathname?.startsWith("/admin");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, signOut } = useAuth();

  const displayName =
    profile?.full_name || user?.email?.split("@")[0] || "Utilisateur";
  const avatarUrl = profile?.avatar_url;
  const role = profile?.role === "admin" ? "Administrateur" : "Étudiant";

  // Ctrl+K / Cmd+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);


  const handleSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  return (
    <>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />

      <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-[#E2E8F0]">
        <div className="h-full max-w-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* ── Left: Logo ── */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="h-9 w-9 rounded-xl bg-[#1D4ED8] flex items-center justify-center shadow-sm">
              <Settings className="h-4.5 w-4.5 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-base font-bold text-[#1E293B] tracking-tight group-hover:text-[#1D4ED8] transition-colors">
                ISTA Hub
              </span>
              <span className="hidden lg:inline text-xs text-[#94A3B8] ml-1.5 font-medium">
                Kasba Tadla
              </span>
            </div>
          </Link>

          {/* ── Center: Search (dashboard only) ── */}
          {isDashboard && (
            <button
              onClick={() => setCmdOpen(true)}
              className="hidden md:flex flex-1 max-w-md mx-4 items-center gap-2.5 bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#3B82F6] focus:border-[#3B82F6] rounded-xl px-3.5 h-10 text-sm text-[#94A3B8] font-medium transition-all cursor-text outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
              aria-label="Ouvrir la palette de commandes"
            >
              <Search className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              <span className="flex-1 text-left">Rechercher une page...</span>
              <kbd className="hidden sm:flex items-center gap-0.5 text-[10px] font-bold border border-[#E2E8F0] bg-white px-1.5 py-0.5 rounded-lg text-[#94A3B8]">
                <Command className="h-3 w-3" />K
              </kbd>
            </button>
          )}

          {/* ── Right: Actions ── */}
          <div className="flex items-center gap-1.5 shrink-0">
            {isDashboard && user ? (
              <>
                {/* Mobile search */}
                <button
                  onClick={() => setCmdOpen(true)}
                  className="md:hidden h-9 w-9 rounded-xl flex items-center justify-center text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors"
                  aria-label="Rechercher"
                >
                  <Search className="h-5 w-5" />
                </button>

                {/* Notifications */}
                <NotificationBell />

                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="h-9 flex items-center gap-2 px-1.5 rounded-xl hover:bg-[#F8FAFC] transition-colors focus:outline-none cursor-pointer"
                    aria-label="Menu utilisateur"
                  >
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Avatar"
                        width={32}
                        height={32}
                        className="h-8 w-8 rounded-full object-cover border border-[#E2E8F0]"
                        unoptimized
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-[#1D4ED8] flex items-center justify-center">
                        <span className="text-[11px] font-bold text-white">
                          {getInitials(displayName)}
                        </span>
                      </div>
                    )}
                    <div className="hidden lg:block text-left">
                      <p className="text-sm font-semibold text-[#1E293B] leading-tight">
                        {displayName}
                      </p>
                      <p className="text-[10px] text-[#94A3B8] leading-tight">
                        {role}
                      </p>
                    </div>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-56 bg-white border border-[#E2E8F0] rounded-xl mt-2 p-1.5 shadow-lg"
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal px-3 py-2">
                        <div className="flex flex-col gap-0.5">
                          <p className="text-sm font-semibold text-[#1E293B]">
                            {displayName}
                          </p>
                          <p className="text-xs text-[#94A3B8]">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator className="bg-[#E2E8F0]" />

                    <DropdownMenuItem
                      onClick={() =>
                        (window.location.href = "/dashboard/profile")
                      }
                      className="cursor-pointer focus:bg-[#EFF6FF] focus:text-[#1D4ED8] rounded-lg px-3 py-2 gap-2.5"
                    >
                      <User className="h-4 w-4 text-[#94A3B8]" />
                      <span className="text-sm font-medium">Mon Profil</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem className="cursor-pointer focus:bg-[#EFF6FF] focus:text-[#1D4ED8] rounded-lg px-3 py-2 gap-2.5">
                      <Settings className="h-4 w-4 text-[#94A3B8]" />
                      <span className="text-sm font-medium">Paramètres</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-[#E2E8F0]" />

                    <DropdownMenuItem
                      onClick={handleSignOut}
                      className="cursor-pointer text-[#EF4444] focus:bg-red-50 focus:text-[#DC2626] rounded-lg px-3 py-2 gap-2.5"
                    >
                      <LogOut className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        Se déconnecter
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile hamburger */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden h-9 w-9 rounded-xl flex items-center justify-center text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors"
                  aria-label="Menu"
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-[#475569] hover:text-[#1D4ED8] px-3 py-2 rounded-xl hover:bg-[#EFF6FF] transition-colors"
                >
                  Se Connecter
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-bold bg-[#1D4ED8] text-white hover:bg-[#1e40af] px-4 py-2 rounded-xl transition-all shadow-sm hover:shadow-md"
                >
                  Inscription
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile Nav Drawer ── */}
      {mobileMenuOpen && isDashboard && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer */}
          <nav className="absolute top-16 left-0 right-0 bg-white border-b border-[#E2E8F0] shadow-lg p-4 space-y-1 max-h-[calc(100vh-64px)] overflow-y-auto">
            {[
              { href: "/dashboard", label: "Tableau de bord" },
              { href: "/dashboard/notifications", label: "Notifications" },
              { href: "/dashboard/resources", label: "Ressources" },
              { href: "/dashboard/events", label: "Événements" },
              { href: "/dashboard/marketplace", label: "Marketplace" },
              { href: "/dashboard/chat", label: "Messagerie" },
              { href: "/dashboard/leaderboard", label: "Classement" },
              { href: "/dashboard/opportunities", label: "Opportunités" },
              { href: "/dashboard/profile", label: "Mon Profil" },
            ].map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#1D4ED8] text-white"
                      : "text-[#475569] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-2 border-t border-[#E2E8F0] mt-2">
              <button
                onClick={handleSignOut}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-[#EF4444] hover:bg-red-50 transition-colors"
              >
                Se déconnecter
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
