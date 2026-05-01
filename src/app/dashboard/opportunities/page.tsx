"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import {
  Briefcase,
  GraduationCap,
  Building2,
  Clock,
  ExternalLink,
  Plus,
  AlertCircle,
  Loader2,
  Search,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Opportunity {
  id: string;
  title: string;
  description: string;
  type: "job" | "scholarship" | "internship";
  deadline: string;
  link: string | null;
  created_by: string;
  created_at: string;
}

const TYPE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  job: { label: "Emploi", icon: Briefcase, color: "text-[#2563EB]", bg: "bg-[#DBEAFE]" },
  scholarship: { label: "Bourse", icon: GraduationCap, color: "text-[#059669]", bg: "bg-[#D1FAE5]" },
  internship: { label: "Stage", icon: Building2, color: "text-[#D97706]", bg: "bg-[#FEF3C7]" },
};

const DEFAULT_TYPE = { label: "Autre", icon: Briefcase, color: "text-[#475569]", bg: "bg-[#F1F5F9]" };

export default function OpportunitiesPage() {
  const { user, profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all"); // "all", "job", "scholarship", "internship"

  // Admin Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newOpp, setNewOpp] = useState({
    title: "",
    description: "",
    type: "internship",
    deadline: "",
    link: "",
  });

  const fetchOpportunities = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("opportunities")
        .select("*")
        .order("created_at", { ascending: false });

      if (err) throw err;
      setOpportunities(data || []);
    } catch (err: unknown) {
      console.error(err);
      setError((err as Error).message || "Erreur lors du chargement des opportunités.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchOpportunities();
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !user) return;

    try {
      setSaving(true);
      const { data, error: err } = await supabase
        .from("opportunities")
        .insert({
          title: newOpp.title,
          description: newOpp.description,
          type: newOpp.type,
          deadline: newOpp.deadline,
          link: newOpp.link || null,
          created_by: user.id,
        })
        .select()
        .single();

      if (err) throw err;

      setOpportunities([data, ...opportunities]);
      setIsModalOpen(false);
      setNewOpp({ title: "", description: "", type: "internship", deadline: "", link: "" });
    } catch (err: unknown) {
      console.error(err);
      alert((err as Error).message || "Erreur lors de la création.");
    } finally {
      setSaving(false);
    }
  };

  // Filter logic
  const filteredOpportunities = opportunities.filter((opp) => {
    const matchesSearch =
      opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opp.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === "all" || opp.type === selectedType;
    return matchesSearch && matchesType;
  });

  // Countdown logic
  const getDeadlineInfo = (deadline: string) => {
    const d = new Date(deadline);
    const now = new Date();
    const diffTime = d.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: "Expiré", color: "text-[#EF4444]", bg: "bg-[#FEF2F2]" };
    }
    if (diffDays === 0) {
      return { text: "Aujourd'hui", color: "text-[#EA580C]", bg: "bg-[#FFF7ED]" };
    }
    if (diffDays <= 3) {
      return { text: `J-${diffDays}`, color: "text-[#EA580C]", bg: "bg-[#FFF7ED]" };
    }
    return { text: `${diffDays} jours restants`, color: "text-[#1E40AF]", bg: "bg-[#EFF6FF]" };
  };

  return (
    <div className="flex flex-col pb-12 w-full max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">Opportunités</h1>
          <p className="text-[#94A3B8] mt-1 text-sm">
            Découvrez les dernières offres de stages, emplois et bourses.
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setIsModalOpen(true)}
            className="h-10 px-5 bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-xl shadow-sm hover:shadow-md font-semibold text-sm transition-all"
          >
            <Plus className="mr-2 h-4 w-4" /> Ajouter une offre
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-[#EF4444] bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 w-full mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une offre..."
            className="w-full bg-white border border-[#E2E8F0] pl-10 pr-4 h-10 text-sm text-[#1E293B] placeholder:text-[#94A3B8] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] shadow-sm transition-all"
          />
        </div>
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="appearance-none w-full bg-white border border-[#E2E8F0] pl-10 pr-8 h-10 text-sm font-medium text-[#1E293B] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] shadow-sm transition-all cursor-pointer"
          >
            <option value="all">Tous les types</option>
            <option value="job">Emploi</option>
            <option value="scholarship">Bourse</option>
            <option value="internship">Stage</option>
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8]">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#1E40AF]" />
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center px-6">
          <div className="h-16 w-16 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mb-4">
            <Briefcase className="h-8 w-8 text-[#94A3B8]" />
          </div>
          <p className="text-sm font-semibold text-[#475569] mb-1">Aucune opportunité trouvée</p>
          <p className="text-xs text-[#94A3B8] max-w-xs">
            Modifiez vos filtres ou revenez plus tard pour de nouvelles offres.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredOpportunities.map((opp) => {
            const config = TYPE_CONFIG[opp.type] || DEFAULT_TYPE;
            const Icon = config.icon;
            const deadlineInfo = getDeadlineInfo(opp.deadline);

            return (
              <div
                key={opp.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`h-12 w-12 rounded-xl ${config.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`h-6 w-6 ${config.color}`} />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg border ${config.bg} ${config.color} border-opacity-50`}>
                    {config.label}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#1E293B] mb-2 line-clamp-2 leading-tight">
                  {opp.title}
                </h3>
                <p className="text-sm text-[#64748B] mb-6 line-clamp-3 leading-relaxed flex-1">
                  {opp.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#F1F5F9]">
                  <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${deadlineInfo.bg}`}>
                    <Clock className={`h-3.5 w-3.5 ${deadlineInfo.color}`} />
                    <span className={`text-xs font-semibold ${deadlineInfo.color}`}>
                      {deadlineInfo.text}
                    </span>
                  </div>

                  {opp.link && (
                    <a
                      href={opp.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#1E293B] rounded-lg text-xs font-semibold transition-colors"
                    >
                      Postuler <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Create Modal */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#0F172A]/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E2E8F0] flex justify-between items-center">
              <h2 className="text-lg font-bold text-[#1E293B]">Ajouter une opportunité</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-[#94A3B8] hover:text-[#EF4444] transition-colors"
              >
                <AlertCircle className="h-5 w-5 hidden" /> {/* spacer */}
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">Titre</label>
                <input
                  required
                  type="text"
                  value={newOpp.title}
                  onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                  placeholder="Ex: Stage PFE Développeur Fullstack"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">Type</label>
                <select
                  value={newOpp.type}
                  onChange={(e) => setNewOpp({ ...newOpp, type: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                >
                  <option value="internship">Stage</option>
                  <option value="job">Emploi</option>
                  <option value="scholarship">Bourse</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">Date limite</label>
                <input
                  required
                  type="date"
                  value={newOpp.deadline}
                  onChange={(e) => setNewOpp({ ...newOpp, deadline: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">Lien (optionnel)</label>
                <input
                  type="url"
                  value={newOpp.link}
                  onChange={(e) => setNewOpp({ ...newOpp, link: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1E293B] mb-1.5">Description</label>
                <textarea
                  required
                  rows={4}
                  value={newOpp.description}
                  onChange={(e) => setNewOpp({ ...newOpp, description: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#DBEAFE] transition-all resize-none"
                  placeholder="Détails de l'opportunité..."
                />
              </div>

              <div className="flex justify-end gap-2 mt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-[#1E40AF] hover:bg-[#1E3A8A] text-white rounded-xl"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
                  Ajouter
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
