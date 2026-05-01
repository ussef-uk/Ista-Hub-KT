"use client"

import React, { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Upload, Search, Download, X, FileText, Inbox, AlertCircle,
  BookOpen, ClipboardList, GraduationCap, Trash2, Star, Loader2
} from "lucide-react"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"
import { User } from "@supabase/supabase-js"
import { nanoid } from "nanoid"
import { resourcesFeedbackService } from "@/lib/services/resources-feedback.service"
import SearchBar from "@/components/resources/SearchBar"
import FiltersBar, { SortOrder } from "@/components/resources/FiltersBar"

/* ── Type config ── */
const TYPE_CONFIG: Record<string, {
  icon: React.ElementType
  badge: string
}> = {
  Cours:  { icon: BookOpen,      badge: "bg-[#DBEAFE] text-[#1D4ED8]" },
  TP:     { icon: ClipboardList, badge: "bg-[#FEF3C7] text-[#92400E]" },
  Examen: { icon: GraduationCap, badge: "bg-[#FEE2E2] text-[#991B1B]" },
}
const DEFAULT_TYPE = TYPE_CONFIG.Cours

const RESULT_LIMIT = 50

interface Resource {
  id: string
  title: string
  description: string
  type: string
  size: string
  file_url: string | null
  user_id: string
  created_at: string
  track?: string | null
}

/* ═══════════════════════════════════════════ */

export default function ResourcesPage() {
  const [searchInput, setSearchInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedTrack, setSelectedTrack] = useState<string>("all")
  const [sort, setSort] = useState<SortOrder>("newest")

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [uploadType, setUploadType] = useState("Cours")
  const [isLoading, setIsLoading] = useState(true)
  const [resources, setResources] = useState<Resource[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [resourceAverages, setResourceAverages] = useState<Record<string, { average: number; count: number }>>({})

  /* ── Fetch ── */
  const fetchResources = useCallback(async (
    query: string,
    type: string,
    track: string,
    sortOrder: SortOrder,
  ) => {
    setIsLoading(true)
    setErrorMsg(null)

    let q = supabase
      .from("resources")
      .select("*")
      .order("created_at", { ascending: sortOrder === "oldest" })
      .limit(RESULT_LIMIT)

    const trimmed = query.trim()
    if (trimmed) {
      q = q.or(`title.ilike.%${trimmed}%,description.ilike.%${trimmed}%`)
    }

    if (type && type !== "all") {
      q = q.eq("type", type)
    }

    if (track && track !== "all") {
      q = q.eq("track", track)
    }

    const { data, error } = await q

    if (error) {
      setErrorMsg(error.message)
      if (process.env.NODE_ENV !== "production") {
        console.error("Fetch resources error:", error)
      }
      setResources([])
      setResourceAverages({})
      setIsLoading(false)
      return
    }

    const rows = (data || []) as Resource[]
    setResources(rows)

    if (rows.length > 0) {
      try {
        const ids = rows.map(r => r.id)
        const averages = await resourcesFeedbackService.getAverageRatingsForResources(ids)
        setResourceAverages(averages)
      } catch {
        setResourceAverages({})
      }
    } else {
      setResourceAverages({})
    }

    setIsLoading(false)
  }, [])

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setSearchQuery(searchInput.trim())
    }, 300)
    return () => clearTimeout(t)
  }, [searchInput])

  // Refetch
  useEffect(() => {
    const t = setTimeout(() => {
      void fetchResources(searchQuery, selectedType, selectedTrack, sort)
    }, 0)
    return () => clearTimeout(t)
  }, [fetchResources, searchQuery, selectedType, selectedTrack, sort])

  useEffect(() => {
    const loadSession = async () => {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user || null)
    }

    loadSession()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  /* ── Helpers ── */
  const handleError = (msg: string, err?: unknown | Record<string, unknown>) => {
    if (process.env.NODE_ENV !== "production") {
      console.error(msg, err)
    }
    toast.error(msg, {
      description: ((err as Error)?.message) || "Unexpected server error"
    })
  }

  const handleDelete = useCallback(async (resource: Resource) => {
    if (!user || user.id !== resource.user_id) {
      toast.error("Unauthorized action")
      return
    }

    try {
      setDeletingId(resource.id)
      if (resource.file_url) {
        const fileName = resource.file_url.split("/").pop()
        if (fileName) {
          await supabase.storage.from("files").remove([fileName])
        }
      }
      const { error } = await supabase.from("resources").delete().eq("id", resource.id)
      if (error) throw error

      setResources(prev => prev.filter(r => r.id !== resource.id))
      toast.success("Ressource supprimée")
    } catch (err: unknown) {
      handleError("Erreur de suppression", err)
    } finally {
      setDeletingId(null)
    }
  }, [user])

  /* ── Upload ── */
  const handleUpload = async () => {
    if (!file) return
    if (uploading) return

    if (!user || !user.id) {
      toast.error("Utilisateur non authentifié")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large (max 5MB)")
      return
    }

    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg"
    ]

    if (!allowedTypes.includes(file.type)) {
      toast.error("Invalid file type")
      return
    }

    try {
      setUploading(true)

      const safeName = file.name
        .replace(/\s+/g, "_")
        .replace(/[^\w.-]/g, "")
      const fileName = `${nanoid()}_${safeName}`

      const { error: uploadError } = await supabase.storage
        .from("files")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false
        })

      if (uploadError) {
        handleError("Upload error", uploadError)
        return
      }

      const { data } = supabase.storage.from("files").getPublicUrl(fileName)

      const newResource = {
        title: file.name,
        description: "Fichier uploadé",
        type: uploadType,
        size: Math.round(file.size / 1024) + " KB",
        file_url: data.publicUrl,
        user_id: user.id,
      }

      const { data: insertedData, error } = await supabase
        .from("resources")
        .insert(newResource)
        .select()
        .single()

      if (error) {
        await supabase.storage.from("files").remove([fileName])
        handleError("Upload failed", error)
        return
      }

      toast.success("Ressource ajoutée !", { description: file.name })
      setFile(null)

      if (insertedData) {
        setResources(prev => [insertedData as Resource, ...prev])
      }
    } catch (err) {
      handleError("UPLOAD FLOW ERROR", err)
    } finally {
      setUploading(false)
    }
  }

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedType !== "all" ||
    selectedTrack !== "all"

  return (
    <div className="flex flex-col pb-12 w-full">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">Ressources</h1>
          <p className="text-[#94A3B8] mt-0.5 text-sm">
            Cours, TPs et examens déposés par vos pairs.
          </p>
        </div>
        <Button
          onClick={() => document.getElementById("fileInput")?.click()}
          className="h-10 px-5 bg-[#1D4ED8] hover:bg-[#1e40af] text-white rounded-xl shadow-sm hover:shadow-md font-semibold text-sm transition-all"
        >
          <Upload className="mr-2 h-4 w-4" /> Uploader
        </Button>
        <input
          type="file"
          id="fileInput"
          className="hidden"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null)
            e.target.value = ""
          }}
        />
      </div>

      {/* ── Error ── */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-[#EF4444] rounded-xl px-5 py-3 mb-6 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* ── Upload bar ── */}
      {file && (
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl px-5 py-3 mb-6">
          <FileText className="h-5 w-5 text-[#1D4ED8] shrink-0 hidden sm:block" />
          <div className="flex-1 min-w-0 w-full">
            <p className="text-sm font-semibold text-[#1E293B] truncate">{file.name}</p>
            <p className="text-xs text-[#94A3B8]">{Math.round(file.size / 1024)} KB</p>
          </div>
          <select
            value={uploadType}
            onChange={(e) => setUploadType(e.target.value)}
            className="h-9 px-3 rounded-xl border border-[#BFDBFE] bg-white text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]"
          >
            <option value="Cours">Cours</option>
            <option value="TP">TP</option>
            <option value="Examen">Examen</option>
          </select>
          <Button
            onClick={handleUpload}
            disabled={uploading}
            className="h-9 px-4 bg-[#1D4ED8] hover:bg-[#1e40af] text-white rounded-xl font-semibold text-xs shadow-sm transition-all disabled:opacity-50"
          >
            {uploading ? "Upload..." : "Confirmer"}
          </Button>
          <button
            onClick={() => setFile(null)}
            className="h-8 w-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#94A3B8] hover:text-[#EF4444] hover:border-red-200 transition-all"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ── Search + Filters ── */}
      <div className="flex flex-col gap-3 w-full mb-6 bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-sm">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
        />
        <FiltersBar
          selectedType={selectedType}
          selectedTrack={selectedTrack}
          sort={sort}
          onTypeChange={setSelectedType}
          onTrackChange={setSelectedTrack}
          onSortChange={setSort}
        />
      </div>

      {/* ── Content ── */}
      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#F8FAFC]">
                <th className="text-left text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3">Titre</th>
                <th className="text-left text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3">Type</th>
                <th className="text-left text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Filière</th>
                <th className="text-left text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3 hidden md:table-cell">Taille</th>
                <th className="text-left text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3 hidden lg:table-cell">Date</th>
                <th className="text-right text-xs font-semibold text-[#94A3B8] uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-5 py-3.5"><div className="h-4 w-48 bg-[#F1F5F9] rounded" /></td>
                  <td className="px-5 py-3.5"><div className="h-5 w-16 bg-[#F1F5F9] rounded-full" /></td>
                  <td className="px-5 py-3.5 hidden sm:table-cell"><div className="h-4 w-12 bg-[#F1F5F9] rounded" /></td>
                  <td className="px-5 py-3.5 hidden md:table-cell"><div className="h-4 w-16 bg-[#F1F5F9] rounded" /></td>
                  <td className="px-5 py-3.5 hidden lg:table-cell"><div className="h-4 w-20 bg-[#F1F5F9] rounded" /></td>
                  <td className="px-5 py-3.5"><div className="h-4 w-20 bg-[#F1F5F9] rounded ml-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : resources.length === 0 && hasActiveFilters ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#94A3B8]">
          <div className="h-14 w-14 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mb-4">
            <Search className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#475569] mb-1">Aucun résultat trouvé</p>
          <p className="text-xs text-[#94A3B8]">
            Essayez de modifier votre recherche ou vos filtres.
          </p>
          <button
            onClick={() => {
              setSearchInput("")
              setSelectedType("all")
              setSelectedTrack("all")
            }}
            className="mt-4 text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : resources.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-[#94A3B8]">
          <div className="h-14 w-14 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mb-4">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#475569] mb-1">Aucune ressource disponible</p>
          <p className="text-xs text-[#94A3B8]">Cliquez sur &quot;Uploader&quot; pour en ajouter une.</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-[#94A3B8] mb-3 font-medium">
            {resources.length} résultat{resources.length > 1 ? "s" : ""}
            {resources.length >= RESULT_LIMIT ? ` (limités à ${RESULT_LIMIT})` : ""}
          </p>

          <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[#94A3B8]">
                    <th className="text-left font-semibold px-5 py-3 text-xs uppercase tracking-wider">Titre</th>
                    <th className="text-left font-semibold px-5 py-3 text-xs uppercase tracking-wider">Type</th>
                    <th className="text-left font-semibold px-5 py-3 text-xs uppercase tracking-wider hidden sm:table-cell">Filière</th>
                    <th className="text-left font-semibold px-5 py-3 text-xs uppercase tracking-wider hidden md:table-cell">Taille</th>
                    <th className="text-left font-semibold px-5 py-3 text-xs uppercase tracking-wider hidden lg:table-cell">Date</th>
                    <th className="text-right font-semibold px-5 py-3 text-xs uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {resources.map((r) => (
                    <MemoizedResourceRow
                      key={r.id}
                      resource={r}
                      onDelete={() => handleDelete(r)}
                      canDelete={user?.id === r.user_id}
                      isDeleting={deletingId === r.id}
                      averageRating={resourceAverages[r.id]?.average}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Resource table row (memoized) ── */
const MemoizedResourceRow = React.memo(ResourceRow)

function ResourceRow({ resource, onDelete, canDelete, isDeleting, averageRating }: {
  resource: Resource
  onDelete: () => void
  canDelete: boolean
  isDeleting?: boolean
  averageRating?: number
}) {
  const rowRouter = useRouter()
  const config = TYPE_CONFIG[resource.type] || DEFAULT_TYPE
  const Icon = config.icon

  const date = new Date(resource.created_at).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  return (
    <tr
      className="hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
      onClick={() => rowRouter.push(`/dashboard/resources/${resource.id}`)}
    >
      {/* Title */}
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-[#EFF6FF] flex items-center justify-center shrink-0 group-hover:bg-[#DBEAFE] transition-colors">
            <Icon className="h-4 w-4 text-[#1D4ED8]" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-[#1E293B] truncate max-w-[250px]">
              {resource.title}
            </p>
            {averageRating !== undefined && averageRating > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#D97706]">
                <Star className="h-2.5 w-2.5 fill-[#FBBF24] text-[#FBBF24]" />
                {averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>
      </td>

      {/* Type */}
      <td className="px-5 py-3.5">
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${config.badge}`}>
          {resource.type}
        </span>
      </td>

      {/* Track */}
      <td className="px-5 py-3.5 hidden sm:table-cell">
        <span className="text-sm text-[#475569]">
          {resource.track || "—"}
        </span>
      </td>

      {/* Size */}
      <td className="px-5 py-3.5 hidden md:table-cell">
        <span className="text-sm text-[#475569]">
          {resource.size || "—"}
        </span>
      </td>

      {/* Date */}
      <td className="px-5 py-3.5 hidden lg:table-cell">
        <span className="text-sm text-[#475569]">{date}</span>
      </td>

      {/* Actions */}
      <td className="px-5 py-3.5">
        <div className="flex items-center justify-end gap-2">
          {resource.file_url ? (
            <a
              href={resource.file_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> Ouvrir
            </a>
          ) : (
            <span className="text-xs text-[#94A3B8]">—</span>
          )}

          {canDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              disabled={isDeleting}
              className="h-8 w-8 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-[#EF4444] hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              {isDeleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}
