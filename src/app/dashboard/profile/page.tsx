"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import {
  Save,
  Camera,
  Upload,
  FileText,
  Sparkles,
  Award,
  Loader2,
  ExternalLink,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { nanoid } from "nanoid";

interface UserStats {
  resourcesCount: number;
  eventsJoined: number;
  marketplaceItems: number;
}

export default function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const userId = user?.id;

  const [fullName, setFullName] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const resolvedFullName = fullName ?? profile?.full_name ?? "";
  const resolvedAvatarUrl = avatarUrl ?? profile?.avatar_url ?? "";

  const displayName =
    resolvedFullName || user?.email?.split("@")[0] || "Utilisateur";
  const avatarSrc =
    resolvedAvatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=38bdf8&color=fff&bold=true&size=128`;

  // ── Fetch user stats ──
  const fetchStats = useCallback(async () => {
    if (!userId) return;
    setStatsLoading(true);

    try {
      const [resCount, evtCount, mktCount] = await Promise.all([
        supabase
          .from("resources")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),
        supabase
          .from("event_participants")
          .select("event_id", { count: "exact", head: true })
          .eq("user_id", userId),
        supabase
          .from("marketplace")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId),
      ]);

      setStats({
        resourcesCount: resCount.count ?? 0,
        eventsJoined: evtCount.count ?? 0,
        marketplaceItems: mktCount.count ?? 0,
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    } finally {
      setStatsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const init = async () => {
      await fetchStats();
    };
    init();
  }, [fetchStats]);

  // ── Avatar upload ──
  const handleAvatarUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !userId) return;

      if (file.size > 2 * 1024 * 1024) {
        toast.error("Image trop volumineuse", {
          description: "Maximum 2MB.",
        });
        return;
      }

      const allowed = ["image/png", "image/jpeg", "image/webp"];
      if (!allowed.includes(file.type)) {
        toast.error("Format non supporté", {
          description: "Utilisez PNG, JPG ou WebP.",
        });
        return;
      }

      setUploading(true);

      try {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${userId}/${nanoid()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("avatars").getPublicUrl(filePath);

        // Update DB
        const { error: dbError } = await supabase
          .from("profiles")
          .update({ avatar_url: publicUrl })
          .eq("id", userId);

        if (dbError) throw dbError;

        setAvatarUrl(publicUrl);
        updateProfile({ avatar_url: publicUrl });
        toast.success("Avatar mis à jour !");
      } catch (err) {
        console.error("Avatar upload error:", err);
        toast.error("Erreur lors de l'upload");
      } finally {
        setUploading(false);
      }
    },
    [userId, updateProfile]
  );

  // ── Save profile ──
  const handleSave = useCallback(async () => {
    if (!user) return;
    setSaving(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: resolvedFullName || null,
          avatar_url: resolvedAvatarUrl || null,
        })
        .eq("id", user.id);

      if (error) throw error;

      updateProfile({
        full_name: resolvedFullName || null,
        avatar_url: resolvedAvatarUrl || null,
      });

      toast.success("Profil mis à jour", {
        description: "Vos modifications ont été enregistrées.",
      });
    } catch (err) {
      toast.error("Erreur", {
        description: (err as Error)?.message || "Veuillez réessayer.",
      });
    } finally {
      setSaving(false);
    }
  }, [user, resolvedFullName, resolvedAvatarUrl, updateProfile]);

  // ── Remove avatar ──
  const handleRemoveAvatar = useCallback(async () => {
    if (!userId) return;

    try {
      await supabase
        .from("profiles")
        .update({ avatar_url: null })
        .eq("id", userId);

      setAvatarUrl("");
      updateProfile({ avatar_url: null });
      toast.success("Avatar supprimé");
    } catch {
      toast.error("Erreur lors de la suppression");
    }
  }, [userId, updateProfile]);

  // ── Stats config ──
  const STAT_CARDS = [
    {
      label: "Crédits",
      value: String(profile?.credits ?? 0),
      icon: Sparkles,
      bg: "bg-[#E0F2FE]",
      border: "border-[#BAE6FD]",
      color: "text-[#0EA5E9]",
    },
    {
      label: "Ressources",
      value: statsLoading ? "…" : String(stats?.resourcesCount ?? 0),
      icon: FileText,
      bg: "bg-[#DCFCE7]",
      border: "border-[#A7F3D0]",
      color: "text-[#059669]",
    },
    {
      label: "Événements",
      value: statsLoading ? "…" : String(stats?.eventsJoined ?? 0),
      icon: Award,
      bg: "bg-[#FEF3C7]",
      border: "border-[#FDE68A]",
      color: "text-[#D97706]",
    },
    {
      label: "Offres",
      value: statsLoading ? "…" : String(stats?.marketplaceItems ?? 0),
      icon: Upload,
      bg: "bg-[#EDE9FE]",
      border: "border-[#C4B5FD]",
      color: "text-[#7C3AED]",
    },
  ];

  return (
    <div className="flex flex-col gap-8 pb-12 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">
          Mon Profil
        </h1>
        <p className="text-[#64748B] mt-1 text-sm font-medium">
          Gérez vos informations personnelles.
        </p>
      </div>

      {/* Avatar Section */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
        <div className="flex items-center gap-5">
          <div className="relative group">
            <Image
              src={avatarSrc}
              alt="Avatar"
              width={80}
              height={80}
              className="h-20 w-20 rounded-2xl object-cover border-2 border-[#E2E8F0] transition-all group-hover:border-[#38BDF8]"
              unoptimized
            />

            {/* Upload overlay */}
            <label className="absolute inset-0 rounded-2xl bg-black/0 group-hover:bg-black/30 flex items-center justify-center cursor-pointer transition-all">
              <input
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarUpload}
                disabled={uploading}
              />
              {uploading ? (
                <Loader2 className="h-5 w-5 text-white animate-spin opacity-0 group-hover:opacity-100 transition-opacity" />
              ) : (
                <Camera className="h-5 w-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </label>

            {/* Camera badge */}
            <div className="absolute -bottom-1 -right-1 h-7 w-7 bg-[#38BDF8] rounded-lg flex items-center justify-center shadow-sm">
              <Camera className="h-3.5 w-3.5 text-white" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-lg font-bold text-[#0F172A] truncate">
              {displayName}
            </p>
            <p className="text-sm text-[#64748B] truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg border bg-[#E0F2FE] text-[#0EA5E9] border-[#BAE6FD]">
                {profile?.role === "admin" ? "Administrateur" : "Étudiant"}
              </span>
              {resolvedAvatarUrl && (
                <button
                  onClick={handleRemoveAvatar}
                  className="text-[10px] text-[#94A3B8] hover:text-[#DC2626] transition-colors flex items-center gap-0.5"
                >
                  <X className="h-3 w-3" /> Supprimer l&apos;avatar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STAT_CARDS.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">
                  {s.label}
                </p>
                <div
                  className={`h-7 w-7 rounded-lg ${s.bg} ${s.border} border flex items-center justify-center`}
                >
                  <Icon className={`h-3.5 w-3.5 ${s.color}`} />
                </div>
              </div>
              <p className="text-xl font-black text-[#0F172A]">{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Edit Form */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6 space-y-5">
        <h2 className="text-sm font-bold text-[#94A3B8] uppercase tracking-widest">
          Informations
        </h2>

        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            Nom complet
          </label>
          <input
            id="profile-name"
            type="text"
            value={resolvedFullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Votre nom complet"
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#38BDF8] focus:ring-4 focus:ring-[#E0F2FE] shadow-sm"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            Email
          </label>
          <input
            id="profile-email"
            type="email"
            value={user?.email || ""}
            disabled
            className="w-full h-11 px-4 bg-[#F8FAFC] text-sm text-[#94A3B8] rounded-xl border border-[#E2E8F0] cursor-not-allowed"
          />
          <p className="text-[11px] text-[#94A3B8] mt-1">
            L&apos;email ne peut pas être modifié.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-avatar-url"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            URL de l&apos;avatar (optionnel)
          </label>
          <input
            id="profile-avatar-url"
            type="url"
            value={resolvedAvatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://example.com/avatar.jpg"
            className="w-full h-11 px-4 bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] rounded-xl border border-[#E2E8F0] outline-none transition-all focus:border-[#38BDF8] focus:ring-4 focus:ring-[#E0F2FE] shadow-sm"
          />
          <p className="text-[11px] text-[#94A3B8] mt-1">
            Ou cliquez sur l&apos;avatar ci-dessus pour uploader une image.
          </p>
        </div>

        <div className="pt-2">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="h-10 px-6 bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl shadow-sm hover:shadow-md border-0 font-bold text-sm hover:-translate-y-0.5 transition-all disabled:opacity-50"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
        <h2 className="text-sm font-bold text-[#94A3B8] uppercase tracking-widest mb-4">
          Compte
        </h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#64748B]">ID utilisateur</span>
            <span className="font-mono text-[11px] text-[#94A3B8] bg-[#F8FAFC] px-2 py-1 rounded">
              {user?.id?.slice(0, 8)}…
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Membre depuis</span>
            <span className="text-[#0F172A] font-medium">
              {profile?.created_at
                ? new Date(profile.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#64748B]">Rôle</span>
            <span className="text-[#0F172A] font-medium capitalize">
              {profile?.role || "student"}
            </span>
          </div>
          {profile?.referral_code && (
            <div className="flex justify-between items-center">
              <span className="text-[#64748B]">Code parrainage</span>
              <span className="font-mono text-xs text-[#0EA5E9] bg-[#E0F2FE] border border-[#BAE6FD] px-2.5 py-1 rounded-lg font-bold">
                {profile.referral_code}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Billing & Subscription */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm p-6">
        <h2 className="text-sm font-bold text-[#94A3B8] uppercase tracking-widest mb-4">
          Abonnement & Facturation
        </h2>
        <div className="space-y-3 text-sm mb-6">
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Plan actuel</span>
            <span className="text-[#0F172A] font-bold uppercase tracking-wider">
              {profile?.plan || "free"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Statut</span>
            <span
              className={`px-2 py-1 rounded text-xs font-bold ${
                profile?.subscription_status === "active"
                  ? "bg-green-100 text-green-700"
                  : profile?.subscription_status === "past_due"
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-700"
              }`}
            >
              {profile?.subscription_status || "inactif"}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#64748B]">Crédits disponibles</span>
            <span className="text-[#0F172A] font-medium">
              {profile?.credits || 0}
            </span>
          </div>
        </div>

        {profile?.stripe_customer_id ? (
          <Button
            onClick={async () => {
              setSaving(true);
              try {
                const {
                  data: { session },
                } = await supabase.auth.getSession();

                if (!session?.access_token) {
                  toast.error("Session expired. Please log in again.");
                  setSaving(false);
                  return;
                }

                const res = await fetch("/api/stripe/portal", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.access_token}`,
                  },
                  body: JSON.stringify({}),
                });
                const data = (await res.json()) as {
                  error?: string;
                  url?: string;
                };
                if (!res.ok) {
                  toast.error(data.error || "Billing portal failed");
                  setSaving(false);
                  return;
                }
                if (data.url) window.location.href = data.url;
              } catch {
                toast.error("Erreur d'accès au portail de facturation");
                setSaving(false);
              }
            }}
            disabled={saving}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl h-10 font-bold text-sm transition-all"
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            {saving ? "Redirection..." : "Gérer l'abonnement"}
          </Button>
        ) : (
          <Button
            onClick={() => (window.location.href = "/pricing")}
            className="w-full bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl h-10 font-bold text-sm transition-all"
          >
            Voir les plans premium
          </Button>
        )}
      </div>
    </div>
  );
}
