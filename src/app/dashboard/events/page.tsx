"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Users, MapPin, Calendar as CalendarIcon, ChevronRight } from "lucide-react";
import { SkeletonEventCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

interface EventRow {
  id: string;
  title: string;
  description: string;
  date: string;
  time_range: string;
  location: string;
  max_participants: number;
}

export default function EventsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("date", { ascending: true });

      if (!error && data) setEvents(data);
      setIsLoading(false);
    };
    fetchEvents();
  }, []);

  const handleJoin = (id: string, name: string) => {
    setJoinedIds(prev => [...prev, id]);
    toast.success("Inscription confirmée !", { description: name });
  };

  return (
    <div className="flex flex-col pb-12 w-full max-w-6xl">
      {/* Head */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black text-[#0F172A] tracking-tight">Événements Campus</h1>
          <p className="text-[#64748B] mt-1 text-sm font-medium">Ateliers, hackathons et conférences ISTA KT.</p>
        </div>
        <Button
          onClick={() => toast.info("Bientôt disponible", { description: "La création d'événements arrive prochainement." })}
          className="h-10 px-5 bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl shadow-sm hover:shadow-md border-0 font-bold text-sm hover:-translate-y-0.5 transition-all"
        >
          <Plus className="mr-2 h-4 w-4" /> Nouvel Événement
        </Button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonEventCard key={i} />)}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarIcon}
          title="Aucun événement programmé"
          description="Il n'y a pas encore d'événements. Soyez le premier à en organiser un !"
          ctaLabel="Créer un événement"
          onCtaClick={() => toast.info("Bientôt disponible")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const isJoined = joinedIds.includes(ev.id);
            const participants = 45; // placeholder until participant counting is implemented
            const pct = Math.round((participants / ev.max_participants) * 100);
            const isFull = participants >= ev.max_participants;

            const d = ev.date ? new Date(ev.date) : null;
            const dayOfWeek = d ? d.toLocaleDateString("fr-FR", { weekday: "short" }).slice(0, 3) : "—";
            const month = d ? d.toLocaleDateString("fr-FR", { month: "short" }).toUpperCase() : "";
            const day = d ? String(d.getDate()).padStart(2, "0") : "—";

            return (
              <div key={ev.id} className="bg-white p-6 rounded-xl border border-[#E2E8F0] hover:border-[#BAE6FD] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col shadow-sm">
                {/* Date + Badge */}
                <div className="flex justify-between items-start mb-5">
                  <div className="flex flex-col items-center justify-center bg-[#F8FAFC] rounded-xl px-3.5 py-2 border border-[#E2E8F0] shrink-0">
                    <span className="text-[9px] font-bold text-[#94A3B8] uppercase tracking-widest">{dayOfWeek} {month}</span>
                    <span className="text-2xl font-black text-[#0F172A] leading-tight">{day}</span>
                  </div>
                  {isJoined && (
                    <span className="text-[10px] font-bold text-[#0EA5E9] bg-[#E0F2FE] border border-[#BAE6FD] px-2.5 py-1 flex items-center gap-1 rounded-lg uppercase tracking-wider">
                      <Users className="h-3 w-3" /> Inscrit
                    </span>
                  )}
                  {isFull && !isJoined && (
                    <span className="text-[10px] font-bold text-[#DC2626] bg-[#FEE2E2] border border-[#FECACA] px-2.5 py-1 rounded-lg uppercase tracking-wider">
                      Complet
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-[#0F172A] text-base mb-3 tracking-tight">{ev.title}</h3>

                <div className="flex flex-col gap-2 mb-4">
                  {ev.time_range && (
                    <div className="flex items-center text-[#64748B] text-xs font-medium gap-2">
                      <CalendarIcon className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" /> {ev.time_range}
                    </div>
                  )}
                  {ev.location && (
                    <div className="flex items-center text-[#64748B] text-xs font-medium gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" /> {ev.location}
                    </div>
                  )}
                  <div className="flex items-center text-[#64748B] text-xs font-medium gap-2">
                    <Users className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" /> {participants} / {ev.max_participants} participants
                  </div>
                </div>

                {/* Capacity Progress */}
                <div className="mb-5">
                  <div className="w-full h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pct >= 90 ? "bg-[#EF4444]" : pct >= 60 ? "bg-[#F59E0B]" : "bg-[#38BDF8]"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-[#94A3B8] font-semibold mt-1">{pct}% des places réservées</p>
                </div>

                {/* CTA */}
                <div className="mt-auto">
                  {!isJoined && !isFull ? (
                    <Button
                      onClick={() => handleJoin(ev.id, ev.title)}
                      className="w-full h-10 bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl shadow-sm border-0 font-bold text-sm hover:-translate-y-[1px] transition-all"
                    >
                      Rejoindre l&apos;événement <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  ) : isJoined ? (
                    <Button
                      disabled
                      className="w-full h-10 text-[#0EA5E9] bg-[#E0F2FE] border border-[#BAE6FD] rounded-xl font-bold text-sm cursor-default opacity-100"
                    >
                      Vous participez déjà ✓
                    </Button>
                  ) : (
                    <Button
                      disabled
                      className="w-full h-10 text-[#94A3B8] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl font-bold text-sm cursor-not-allowed opacity-100"
                    >
                      Événement complet
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
