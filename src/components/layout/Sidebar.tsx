"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bell,
  BookOpen,
  Calendar,
  ShoppingBag,
  MessageSquare,
  Trophy,
  Briefcase,
  User,
  LogOut,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useNotifications } from "@/hooks/useNotifications";

/* ── Navigation definition ── */
const NAV_MAIN = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, exact: false, badge: true },
  { href: "/dashboard/resources", label: "Ressources", icon: BookOpen, exact: false },
  { href: "/dashboard/events", label: "Événements", icon: Calendar, exact: false },
  { href: "/dashboard/marketplace", label: "Marketplace", icon: ShoppingBag, exact: false },
  { href: "/dashboard/chat", label: "Messagerie", icon: MessageSquare, exact: false },
];

const NAV_SECONDARY = [
  { href: "/dashboard/leaderboard", label: "Classement", icon: Trophy, exact: false },
  { href: "/dashboard/opportunities", label: "Opportunités", icon: Briefcase, exact: false },
];

const NAV_ACCOUNT = [
  { href: "/dashboard/profile", label: "Mon Profil", icon: User, exact: false },
];

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function Sidebar() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const { unreadCount } = useNotifications();

  const isActive = (item: { href: string; exact: boolean }) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(item.href + "/");
  };

  const displayName = profile?.full_name || "Utilisateur";
  const avatarUrl = profile?.avatar_url;
  const role = profile?.role === "admin" ? "Administrateur" : "Étudiant";

  return (
    <aside className="w-64 fixed left-0 top-16 bottom-0 bg-[#1E3A8A] border-r-0 hidden md:flex flex-col overflow-y-auto z-40 transition-colors duration-300">
      {/* ── Logo / Brand ── */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shadow-sm backdrop-blur-sm">
            <Settings className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">ISTA Hub</p>
            <p className="text-[10px] text-white/60 font-medium leading-tight">Kasba Tadla</p>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/10 mx-4" />

      {/* ── Main Navigation ── */}
      <div className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
        {/* Principal */}
        <div>
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest px-3 mb-2">
            Principal
          </p>
          <nav className="flex flex-col gap-0.5">
            {NAV_MAIN.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              const showBadge = item.badge && unreadCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 group",
                    active
                      ? "bg-white/20 text-white shadow-sm font-semibold"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      active ? "text-white" : "text-white/50 group-hover:text-white/80"
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                  {showBadge && (
                    <span
                      className={cn(
                        "min-w-[20px] h-5 px-1.5 text-[10px] font-bold rounded-full flex items-center justify-center",
                        active
                          ? "bg-white text-[#1E3A8A]"
                          : "bg-[#EF4444] text-white"
                      )}
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Découvrir */}
        <div>
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest px-3 mb-2">
            Découvrir
          </p>
          <nav className="flex flex-col gap-0.5">
            {NAV_SECONDARY.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 group",
                    active
                      ? "bg-white/20 text-white shadow-sm font-semibold"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      active ? "text-white" : "text-white/50 group-hover:text-white/80"
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Compte */}
        <div>
          <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest px-3 mb-2">
            Compte
          </p>
          <nav className="flex flex-col gap-0.5">
            {NAV_ACCOUNT.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-150 group",
                    active
                      ? "bg-white/20 text-white shadow-sm font-semibold"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      active ? "text-white" : "text-white/50 group-hover:text-white/80"
                    )}
                  />
                  <span className="flex-1">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ── User Card + Logout ── */}
      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
          {/* Avatar */}
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={displayName}
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover border border-white/20 shrink-0"
              unoptimized
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-white">
                {getInitials(displayName)}
              </span>
            </div>
          )}

          {/* Name + Role */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {displayName}
            </p>
            <p className="text-[10px] text-white/70 font-medium">{role}</p>
          </div>

          {/* Logout */}
          <button
            onClick={signOut}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-white/10 transition-colors shrink-0"
            title="Se déconnecter"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
