"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  BookOpen,
  ClipboardList,
  GraduationCap,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { resourcesService } from "@/lib/services/resources.service";
import type { Resource } from "@/types/resources";
import ResourceRating from "@/components/resources/ResourceRating";
import ResourceComments from "@/components/resources/ResourceComments";

/* ── Type config ── */
const TYPE_CONFIG: Record<
  string,
  {
    icon: React.ElementType;
    bg: string;
    border: string;
    text: string;
    badge: string;
  }
> = {
  Cours: {
    icon: BookOpen,
    bg: "bg-[#E0F2FE]",
    border: "border-[#BAE6FD]",
    text: "text-[#0EA5E9]",
    badge: "bg-[#E0F2FE] text-[#0EA5E9] border-[#BAE6FD]",
  },
  TP: {
    icon: ClipboardList,
    bg: "bg-[#FEF3C7]",
    border: "border-[#FDE68A]",
    text: "text-[#D97706]",
    badge: "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]",
  },
  Examen: {
    icon: GraduationCap,
    bg: "bg-[#FEE2E2]",
    border: "border-[#FECACA]",
    text: "text-[#DC2626]",
    badge: "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]",
  },
};

const DEFAULT_TYPE = TYPE_CONFIG.Cours;

export default function ResourceDetailPage() {
  const params = useParams();
  const resourceId = params.id as string;

  const [resource, setResource] = useState<Resource | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ── Load data ── */
  useEffect(() => {
    const load = async () => {
      if (!resourceId) {
        setError("ID de ressource manquant");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await resourcesService.getResourceById(resourceId);
        setResource(data as Resource);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Ressource introuvable";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [resourceId]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#38BDF8] mb-3" />
        <p className="text-sm text-[#94A3B8] font-medium">
          Chargement de la ressource…
        </p>
      </div>
    );
  }

  /* ── Error ── */
  if (error || !resource) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-14 w-14 rounded-2xl bg-[#FEE2E2] border border-[#FECACA] flex items-center justify-center mb-4">
          <AlertCircle className="h-6 w-6 text-[#DC2626]" />
        </div>
        <p className="text-sm font-bold text-[#64748B] mb-1">
          {error || "Ressource introuvable"}
        </p>
        <Link
          href="/dashboard/resources"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-[#38BDF8] hover:bg-[#0EA5E9] text-white text-xs font-bold rounded-lg transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour
        </Link>
      </div>
    );
  }

  const config = TYPE_CONFIG[resource.type] || DEFAULT_TYPE;
  const Icon = config.icon;

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl pb-12">
      {/* Back */}
      <Link
        href="/dashboard/resources"
        className="inline-flex items-center gap-1.5 text-sm text-[#64748B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour
      </Link>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6">
        <div className="flex gap-5">
          <div
            className={`h-16 w-16 rounded-2xl ${config.bg} border ${config.border} flex items-center justify-center`}
          >
            <Icon className={`h-8 w-8 ${config.text}`} />
          </div>

          <div className="flex-1">
            <h1 className="text-xl font-bold text-[#0F172A] mb-2">
              {resource.title}
            </h1>

            {resource.description && (
              <p className="text-sm text-[#64748B] mb-4">
                {resource.description}
              </p>
            )}

            {resource.file_url ? (
              <a
                href={resource.file_url}
                target="_blank"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#38BDF8] text-white rounded-xl"
              >
                <Download className="h-4 w-4" />
                Télécharger
              </a>
            ) : (
              <span className="text-sm text-[#94A3B8]">
                Pas de fichier
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Rating */}
      <ResourceRating resourceId={resource.id} />

      {/* Comments */}
      <ResourceComments resourceId={resource.id} />
    </div>
  );
}