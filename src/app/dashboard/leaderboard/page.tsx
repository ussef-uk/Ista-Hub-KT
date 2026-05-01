"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { Trophy, Medal, AlertCircle, Loader2 } from "lucide-react";
import Image from "next/image";

interface LeaderboardUser {
  id: string;
  full_name: string;
  avatar_url: string | null;
  credits: number;
  resourcesCount: number;
  score: number;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        // 1. Fetch top profiles
        const { data: profilesData, error: profilesError } = await supabase
          .from("profiles")
          .select("id, full_name, avatar_url, credits");

        if (profilesError) throw profilesError;

        // 2. Fetch resources count per user
        // We can just fetch all resources' user_ids and count them
        const { data: resourcesData, error: resourcesError } = await supabase
          .from("resources")
          .select("user_id");

        if (resourcesError) throw resourcesError;

        // Count resources per user
        const resourceCounts: Record<string, number> = {};
        resourcesData?.forEach((r) => {
          resourceCounts[r.user_id] = (resourceCounts[r.user_id] || 0) + 1;
        });

        // 3. Combine and calculate score
        // Score logic: credits + (resourcesCount * 50)
        let leaderboard: LeaderboardUser[] = (profilesData || []).map((p) => {
          const rCount = resourceCounts[p.id] || 0;
          const score = (p.credits || 0) + rCount * 50; // simple score formula
          return {
            id: p.id,
            full_name: p.full_name || "Utilisateur",
            avatar_url: p.avatar_url,
            credits: p.credits || 0,
            resourcesCount: rCount,
            score,
          };
        });

        // 4. Sort and get top 10
        leaderboard.sort((a, b) => b.score - a.score);
        leaderboard = leaderboard.slice(0, 10);

        setUsers(leaderboard);
      } catch (err: unknown) {
        console.error("Leaderboard error:", err);
        setError((err as Error).message || "Erreur lors du chargement du classement.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  function getInitials(name: string): string {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }

  const getRankBadge = (index: number) => {
    if (index === 0) {
      return (
        <div className="h-8 w-8 rounded-full bg-[#FEF08A] border-2 border-[#EAB308] flex items-center justify-center shadow-sm">
          <span className="text-sm font-black text-[#854D0E]">1</span>
        </div>
      );
    }
    if (index === 1) {
      return (
        <div className="h-8 w-8 rounded-full bg-[#E2E8F0] border-2 border-[#94A3B8] flex items-center justify-center shadow-sm">
          <span className="text-sm font-black text-[#475569]">2</span>
        </div>
      );
    }
    if (index === 2) {
      return (
        <div className="h-8 w-8 rounded-full bg-[#FED7AA] border-2 border-[#F97316] flex items-center justify-center shadow-sm">
          <span className="text-sm font-black text-[#9A3412]">3</span>
        </div>
      );
    }
    return (
      <div className="h-8 w-8 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center">
        <span className="text-sm font-bold text-[#64748B]">{index + 1}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col pb-12 w-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#1E293B] flex items-center gap-2">
          <Trophy className="h-6 w-6 text-[#1E40AF]" />
          Classement
        </h1>
        <p className="text-[#94A3B8] mt-1 text-sm">
          Découvrez les étudiants les plus engagés de l&apos;ISTA Kasba Tadla. Le score est basé sur les crédits et les ressources partagées.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-sm text-[#EF4444] bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-6">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#1E40AF]" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#94A3B8] border-b border-[#E2E8F0]">
                <th className="text-center font-semibold px-5 py-4 text-xs uppercase tracking-wider w-20">Rang</th>
                <th className="text-left font-semibold px-5 py-4 text-xs uppercase tracking-wider">Étudiant</th>
                <th className="text-center font-semibold px-5 py-4 text-xs uppercase tracking-wider hidden sm:table-cell">Ressources</th>
                <th className="text-center font-semibold px-5 py-4 text-xs uppercase tracking-wider hidden sm:table-cell">Crédits</th>
                <th className="text-right font-semibold px-5 py-4 text-xs uppercase tracking-wider">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {users.map((u, index) => {
                const isCurrentUser = user?.id === u.id;

                return (
                  <tr
                    key={u.id}
                    className={`transition-colors ${
                      isCurrentUser ? "bg-[#EFF6FF] border-l-4 border-l-[#1E40AF]" : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <td className="px-5 py-4 text-center">
                      <div className="flex justify-center">
                        {getRankBadge(index)}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {u.avatar_url ? (
                          <Image
                            src={u.avatar_url}
                            alt={u.full_name}
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded-full object-cover border border-[#E2E8F0]"
                            unoptimized
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-[#1E40AF] flex items-center justify-center shrink-0">
                            <span className="text-sm font-bold text-white">
                              {getInitials(u.full_name)}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className={`font-bold ${isCurrentUser ? "text-[#1E40AF]" : "text-[#1E293B]"}`}>
                            {u.full_name}
                            {isCurrentUser && (
                              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#DBEAFE] text-[#1E40AF]">
                                Vous
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center hidden sm:table-cell">
                      <span className="font-semibold text-[#475569]">{u.resourcesCount}</span>
                    </td>
                    <td className="px-5 py-4 text-center hidden sm:table-cell">
                      <span className="font-semibold text-[#475569]">{u.credits}</span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg text-sm font-bold text-[#1E293B]">
                        {index < 3 && <Medal className={`h-4 w-4 ${index === 0 ? "text-[#EAB308]" : index === 1 ? "text-[#94A3B8]" : "text-[#F97316]"}`} />}
                        {u.score}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-10 text-[#94A3B8]">
              Aucun étudiant trouvé.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
