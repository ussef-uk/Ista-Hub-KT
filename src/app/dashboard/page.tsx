"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import {
  Sparkles,
  BookOpen,
  ShoppingBag,
  ArrowRight,
  Calendar,
  Upload,
  Plus,
  Clock,
  MapPin,
  AlertCircle,
  Inbox,
  Download,
  Users,
} from "lucide-react";

/* ── Types ── */
interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: string;
  size: string | null;
  file_url: string | null;
  created_at: string;
}

interface EventRow {
  id: string;
  title: string;
  description: string | null;
  date: string | null;
  time_range: string | null;
  location: string | null;
}

/* ── Skeletons ── */
function SkeletonStatCard() {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 w-20 bg-[#F1F5F9] rounded" />
        <div className="h-9 w-9 bg-[#F1F5F9] rounded-xl" />
      </div>
      <div className="h-7 w-16 bg-[#F1F5F9] rounded mt-1" />
    </div>
  );
}

function SkeletonTableRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-5 py-3"><div className="h-4 w-40 bg-[#F1F5F9] rounded" /></td>
      <td className="px-5 py-3"><div className="h-5 w-14 bg-[#F1F5F9] rounded-full" /></td>
      <td className="px-5 py-3 hidden sm:table-cell"><div className="h-4 w-20 bg-[#F1F5F9] rounded" /></td>
      <td className="px-5 py-3 hidden md:table-cell"><div className="h-4 w-16 bg-[#F1F5F9] rounded" /></td>
    </tr>
  );
}

function SkeletonEventRow() {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 animate-pulse">
      <div className="h-11 w-11 rounded-xl bg-[#F1F5F9] shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 bg-[#F1F5F9] rounded" />
        <div className="h-3 w-1/2 bg-[#F1F5F9] rounded" />
      </div>
    </div>
  );
}

/* ── Empty / Error ── */
function EmptyBlock({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-[#94A3B8]">
      <Inbox className="h-8 w-8 mb-2" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 px-5 py-4 text-sm text-[#EF4444] bg-red-50 rounded-xl mx-5 my-3">
      <AlertCircle className="h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}

/* ── Type badge ── */
const TYPE_COLORS: Record<string, string> = {
  Cours:  "bg-[#DBEAFE] text-[#1E40AF]",
  TP:     "bg-[#FEF3C7] text-[#92400E]",
  Examen: "bg-[#FEE2E2] text-[#991B1B]",
};

/* ── Stats config ── */
const STAT_CONFIG = [
  { key: "credits",   label: "Crédits ISTA", icon: Sparkles,    color: "text-[#1D4ED8]", bg: "bg-[#EFF6FF]" },
  { key: "resources", label: "Ressources",   icon: BookOpen,    color: "text-[#3B82F6]", bg: "bg-[#DBEAFE]" },
  { key: "events",    label: "Événements",   icon: Users,       color: "text-[#1D4ED8]", bg: "bg-[#EFF6FF]" },
  { key: "services",  label: "Offres",       icon: ShoppingBag, color: "text-[#3B82F6]", bg: "bg-[#DBEAFE]" },
];

/* ── Quick actions ── */
const ACTIONS = [
  { label: "Uploader une ressource", icon: Upload,   href: "/dashboard/resources",   bg: "bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] hover:opacity-90", text: "text-white" },
  { label: "Créer une offre",        icon: Plus,     href: "/dashboard/marketplace", bg: "bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] hover:opacity-90", text: "text-white" },
  { label: "Voir les événements",    icon: Calendar, href: "/dashboard/events",      bg: "bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] hover:opacity-90", text: "text-white" },
];

/* ═══════════════════════════════════════════ */
/* DASHBOARD PAGE                              */
/* ═══════════════════════════════════════════ */

export default function DashboardPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [counts, setCounts] = useState<{ resources: number; services: number; events: number }>({
    resources: 0,
    services: 0,
    events: 0,
  });
  const [profileData, setProfileData] = useState<{ full_name: string; credits: number; role: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const displayName = profileData?.full_name || "Utilisateur";

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  /* ── Fetch ── */
  useEffect(() => {
    let isMounted = true;

    const fetchAll = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const userId = sessionData.session?.user?.id;
        
        if (!userId) {
          if (isMounted) setLoading(false);
          return;
        }

        const [profileRes, resR, resE, countR, countM, countE] = await Promise.all([
          supabase.from("profiles").select("full_name, credits, role").eq("id", userId).single(),
          supabase.from("resources").select("*").order("created_at", { ascending: false }).limit(5),
          supabase.from("events").select("*").order("date", { ascending: true }).limit(4),
          supabase.from("resources").select("id", { count: "exact", head: true }),
          supabase.from("marketplace").select("id", { count: "exact", head: true }),
          supabase.from("events").select("id", { count: "exact", head: true }),
        ]);

        if (!isMounted) return;

        if (profileRes.data) {
          setProfileData(profileRes.data as any);
        }

        const firstError = [resR, resE, countR, countM, countE].find((r) => r.error);
        if (firstError?.error) {
          setError(firstError.error.message);
          setLoading(false);
          return;
        }

        setResources(resR.data ?? []);
        setEvents(resE.data ?? []);
        setCounts({
          resources: countR.count ?? 0,
          services: countM.count ?? 0,
          events: countE.count ?? 0,
        });
      } catch {
        if (isMounted) {
          setError("Impossible de charger les données. Vérifiez votre connexion.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAll();

    const timeoutId = setTimeout(() => {
      if (isMounted) {
        setLoading(false);
      }
    }, 2000);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, []);

  /* ── Stat values ── */
  const statValues: Record<string, string> = {
    credits:   String(profileData?.credits ?? 0),
    resources: String(counts.resources),
    events:    String(counts.events),
    services:  String(counts.services),
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* ── Welcome ── */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-[#1E293B]">
          Bonjour, {displayName} 👋
        </h1>
        <p className="text-[#64748B] mt-1 text-sm capitalize">{today}</p>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-[#EF4444] bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)
          : STAT_CONFIG.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.key}
                  className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                      {s.label}
                    </p>
                    <div className={`h-9 w-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                      <Icon className={`h-4 w-4 ${s.color}`} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-[#1E293B]">
                    {statValues[s.key] || "—"}
                  </p>
                </div>
              );
            })}
      </div>

      {/* ── Quick Actions ── */}
      <div className="flex flex-wrap gap-3">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.label}
              href={a.href}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm hover:shadow-md ${a.bg} ${a.text}`}
            >
              <Icon className="h-4 w-4" /> {a.label}
            </Link>
          );
        })}
      </div>

      {/* ── Two columns ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ─── Resources Table (2/3) ─── */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-sm font-bold text-[#1E293B]">Ressources récentes</h3>
            <Link
              href="/dashboard/resources"
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1e40af] transition-colors flex items-center gap-1"
            >
              Tout voir <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {loading ? (
            <table className="w-full">
              <tbody>
                {[1, 2, 3].map((i) => <SkeletonTableRow key={i} />)}
              </tbody>
            </table>
          ) : error ? (
            <ErrorBlock message="Erreur lors du chargement des ressources." />
          ) : resources.length === 0 ? (
            <EmptyBlock message="Aucune ressource disponible" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[#94A3B8]">
                    <th className="text-left font-semibold px-5 py-2.5 text-xs uppercase tracking-wider">Titre</th>
                    <th className="text-left font-semibold px-5 py-2.5 text-xs uppercase tracking-wider">Type</th>
                    <th className="text-left font-semibold px-5 py-2.5 text-xs uppercase tracking-wider hidden sm:table-cell">Date</th>
                    <th className="text-right font-semibold px-5 py-2.5 text-xs uppercase tracking-wider hidden md:table-cell">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {resources.map((r) => {
                    const date = new Date(r.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                    });

                    return (
                      <tr
                        key={r.id}
                        className="hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-[#EFF6FF] flex items-center justify-center shrink-0">
                              <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1E293B] truncate max-w-[200px]">
                                {r.title}
                              </p>
                              {r.size && (
                                <p className="text-[11px] text-[#94A3B8]">{r.size}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${TYPE_COLORS[r.type] || TYPE_COLORS.Cours}`}>
                            {r.type}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-[#475569] hidden sm:table-cell">
                          {date}
                        </td>
                        <td className="px-5 py-3 text-right hidden md:table-cell">
                          {r.file_url ? (
                            <a
                              href={r.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1e40af] transition-colors"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Ouvrir
                            </a>
                          ) : (
                            <span className="text-xs text-[#94A3B8]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ─── Events (1/3) ─── */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-sm font-bold text-[#1E293B]">Événements à venir</h3>
            <Link
              href="/dashboard/events"
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1e40af] transition-colors flex items-center gap-1"
            >
              Tout voir <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {loading ? (
            <div className="divide-y divide-[#F1F5F9]">
              {[1, 2, 3].map((i) => <SkeletonEventRow key={i} />)}
            </div>
          ) : error ? (
            <ErrorBlock message="Erreur lors du chargement des événements." />
          ) : events.length === 0 ? (
            <EmptyBlock message="Aucun événement programmé" />
          ) : (
            <div className="divide-y divide-[#F1F5F9]">
              {events.map((ev) => {
                const d = ev.date ? new Date(ev.date) : null;
                return (
                  <div
                    key={ev.id}
                    className="flex items-start gap-3.5 px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors"
                  >
                    {/* Date pill */}
                    <div className="h-11 w-11 rounded-xl bg-[#EFF6FF] flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-[#1D4ED8] leading-none">
                        {d ? d.getDate() : "—"}
                      </span>
                      <span className="text-[9px] font-semibold text-[#3B82F6] uppercase">
                        {d ? d.toLocaleDateString("fr-FR", { month: "short" }) : ""}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1E293B] truncate">
                        {ev.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#94A3B8] mt-1">
                        {ev.time_range && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {ev.time_range}
                          </span>
                        )}
                        {ev.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {ev.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}