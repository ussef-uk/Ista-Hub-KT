"use client"

import { useCallback, useEffect, useState } from "react"
import { Plus, ShoppingBag, Trash2, Inbox, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/auth"

interface MarketplaceItem {
  id: string
  title: string
  description: string | null
  price: number
  user_id: string
  file_path: string | null
  created_at: string
}

interface CheckoutResponse {
  error?: string
  owned?: boolean
  url?: string
}

export default function MarketplacePage() {
  const [items, setItems] = useState<MarketplaceItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [title, setTitle] = useState("")
  const [price, setPrice] = useState("")
  const [description, setDescription] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [purchases, setPurchases] = useState<string[]>([])
  const { user, profile } = useAuth()
  const userId = user?.id

  /* ── Fetch ── */
  const fetchItems = useCallback(async () => {
    const { data } = await supabase
      .from("marketplace")
      .select("*")
      .order("created_at", { ascending: false })

    setItems(data || [])
    setIsLoading(false)
  }, [])

  const fetchPurchases = useCallback(async () => {
    if (!userId) {
      setPurchases([])
      return
    }

    const { data, error } = await supabase
      .from("purchases")
      .select("item_id")
      .eq("buyer_id", userId)

    if (!error && data) {
      setPurchases(data.map((p) => p.item_id))
    }
  }, [userId])

  useEffect(() => {
    const fetchTimer = setTimeout(() => {
      fetchItems()
    }, 0)
    return () => clearTimeout(fetchTimer)
  }, [fetchItems])

  useEffect(() => {
    const fetchTimer = setTimeout(() => {
      void fetchPurchases()
    }, 0)
    return () => clearTimeout(fetchTimer)
  }, [fetchPurchases])

  const handleAdd = async () => {
    if (!title.trim() || !price.trim() || !description.trim()) {
      toast.error("Veuillez remplir tous les champs")
      return
    }
    if (!user?.id) {
      toast.error("Utilisateur non authentifié")
      return
    }
    if (profile?.plan === "free") {
      toast.error("Accès restreint")
      return
    }

    try {
      setSubmitting(true)

      const { data: inserted, error: insertError } = await supabase
        .from("marketplace")
        .insert({
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          user_id: user.id,
        })
        .select()
        .single()

      if (insertError || !inserted?.id) {
        toast.error(insertError?.message || "Insert failed")
        return
      }

      const itemId = inserted.id

      if (file) {
        const fileName = `${itemId}`
        const { error: uploadError } = await supabase.storage
          .from("files")
          .upload(fileName, file, { upsert: true })

        if (uploadError) {
          toast.error(uploadError.message)
          return
        }

        const { error: updateError } = await supabase
          .from("marketplace")
          .update({ file_path: fileName })
          .eq("id", itemId)

        if (updateError) {
          toast.error(updateError.message)
          return
        }
        toast.success("Offre créée avec fichier")
      } else {
        toast.success("Offre créée sans fichier")
      }

      setTitle("")
      setDescription("")
      setPrice("")
      setFile(null)
      setShowForm(false)
      fetchItems()

    } catch (err) {
      console.error(err)
      toast.error("Unexpected error")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      toast.error("Vous devez être connecté")
      return
    }

    const { error } = await supabase
      .from("marketplace")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      toast.error("Impossible de supprimer", { description: "Vous n'êtes pas le propriétaire." })
      return
    }

    toast.success("Offre supprimée", { description: name })
    fetchItems()
  }

  const handleCheckout = async (item: MarketplaceItem) => {
    // anti-spam
    if (loadingId === item.id) return

    try {
      setLoadingId(item.id)

      if (!user?.id) {
        toast.error("Utilisateur non authentifié")
        return
      }

      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session?.access_token) {
        toast.error("Session expired. Please log in again.")
        return
      }

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          itemId: item.id,
        }),
      })

      const data = (await res.json()) as CheckoutResponse

      if (!res.ok) {
        toast.error(data.error || "Échec de l'initialisation du paiement")
        return
      }

      if (data.owned) {
        setPurchases((current) =>
          current.includes(item.id) ? current : [...current, item.id]
        )
        toast.success("Already owned")
        return
      }

      if (data.url) {
        window.location.href = data.url
      }
    } catch (err) {
      console.error("Checkout Request Error:", err)
      toast.error("Erreur inattendue")
    } finally {
      // Small timeout to prevent the button from re-enabling while redirecting
      setTimeout(() => setLoadingId(null), 3000)
    }
  }

  const handleDownload = async (filePath: string | null) => {
    if (!filePath) {
      toast.error("Fichier non disponible")
      return
    }

    const { data, error } = await supabase.storage
      .from("files")
      .createSignedUrl(filePath, 60)

    if (error || !data?.signedUrl) {
      toast.error("Accès refusé")
      return
    }

    window.open(data.signedUrl, "_blank")
  }

  return (
    <div className="flex flex-col pb-12 w-full max-w-6xl mx-auto px-4 md:px-6">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Marketplace
          </h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">
            Échangez vos services et produits avec les étudiants ISTA.
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm hover:shadow-md border-0 font-bold text-sm transition-all hover:scale-[1.02] active:scale-95"
        >
          <Plus className="mr-2 h-4 w-4" /> Nouvelle Offre
        </Button>
      </div>

      {/* ── Add form (expandable) ── */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6 space-y-4 animate-in fade-in-0 slide-in-from-top-2 duration-200">
          <h3 className="text-base font-semibold text-gray-900">Ajouter une offre</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Titre de l&apos;offre</label>
              <input
                placeholder="Ex: Formation Next.js"
                className="w-full bg-white border border-gray-200 px-4 h-10 text-sm text-gray-900 placeholder:text-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Prix (DH)</label>
              <input
                placeholder="Ex: 150"
                type="number"
                className="w-full bg-white border border-gray-200 px-4 h-10 text-sm text-gray-900 placeholder:text-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700">Description</label>
            <input
              placeholder="Décrivez votre offre en détail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-gray-200 px-4 h-10 text-sm text-gray-900 placeholder:text-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex items-center gap-4 py-2">
            <label className="text-sm font-semibold text-gray-700">Fichier (optionnel) :</label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 transition-all cursor-pointer"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleAdd}
              disabled={submitting}
              className="h-10 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Ajout...
                </>
              ) : (
                "Ajouter"
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowForm(false)
                setTitle("")
                setPrice("")
                setDescription("")
                setFile(null)
              }}
              className="h-10 px-4 rounded-xl border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold text-sm transition-all"
            >
              Annuler
            </Button>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm animate-pulse h-[160px] flex flex-col gap-3"
            >
              <div className="flex justify-between items-start mb-1">
                <div className="h-10 w-10 bg-gray-100 rounded-xl" />
                <div className="h-6 w-16 bg-gray-100 rounded-md" />
              </div>
              <div className="h-4 w-3/4 bg-gray-100 rounded" />
              <div className="h-3 w-full bg-gray-100 rounded" />
              <div className="mt-auto h-8 w-24 bg-gray-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
          <div className="h-16 w-16 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center mb-4">
            <Inbox className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-base font-bold text-gray-600 mb-1">No offers available</p>
          <p className="text-sm text-gray-500">
            Click &quot;Nouvelle Offre&quot; to create the first listing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md hover:scale-[1.02] hover:border-gray-300 transition-all duration-200 flex flex-col gap-3"
            >
              {/* Icon + price */}
              <div className="flex justify-between items-start">
                <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <ShoppingBag className="h-5 w-5 text-blue-600" />
                </div>
                <span className="bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap">
                  {item.price} DH
                </span>
              </div>

              {/* Text Content */}
              <div className="space-y-1 flex-1">
                <h3 className="text-base font-semibold text-gray-900 line-clamp-1">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
                <div className="pt-1">
                  <span className="text-xs text-gray-400 font-medium">
                    {new Date(item.created_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-2 pt-3 border-t border-gray-100 flex items-center gap-2 flex-wrap">
                {item.file_path && (user?.id === item.user_id || purchases.includes(item.id)) && (
                  <button
                    onClick={() => handleDownload(item.file_path)}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-1"
                  >
                    Download
                  </button>
                )}

                {user?.id === item.user_id ? (
                  <button
                    onClick={() => handleDelete(item.id, item.title)}
                    className="inline-flex items-center justify-center px-3 py-2 text-xs font-bold text-red-600 bg-transparent hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                  </button>
                ) : (
                  <button
                    onClick={() => handleCheckout(item)}
                    disabled={loadingId === item.id || purchases.includes(item.id)}
                    aria-disabled={loadingId === item.id || purchases.includes(item.id)}
                    className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                  >
                    {purchases.includes(item.id) ? (
                      "Owned"
                    ) : loadingId === item.id ? (
                      <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Processing...</>
                    ) : (
                      "Buy"
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
