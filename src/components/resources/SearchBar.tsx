"use client"

import { Search, X } from "lucide-react"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

/**
 * Purely controlled search input. The parent is responsible for debouncing
 * (see resources/page.tsx) — this keeps the component UI-only and avoids
 * internal state-syncing effects.
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = "Rechercher par titre ou description...",
}: SearchBarProps) {
  return (
    <div className="relative flex-1 w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Rechercher des ressources"
        className="w-full bg-white border border-[#E2E8F0] pl-10 pr-10 h-10 text-sm text-[#1E293B] placeholder:text-[#94A3B8] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:ring-4 focus:ring-[#DBEAFE] shadow-sm transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Effacer la recherche"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
