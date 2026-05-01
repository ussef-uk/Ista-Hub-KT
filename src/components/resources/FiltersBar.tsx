"use client"

import { ArrowUpDown, Layers, GraduationCap } from "lucide-react"

export type SortOrder = "newest" | "oldest"

export const TYPE_OPTIONS = [
  { value: "all", label: "Tous les types" },
  { value: "Cours", label: "Cours" },
  { value: "TP", label: "TP" },
  { value: "Examen", label: "Examen" },
] as const

export const TRACK_OPTIONS = [
  { value: "all", label: "Toutes les filières" },
  { value: "TSDI", label: "TSDI" },
  { value: "TSGE", label: "TSGE" },
  { value: "TRI", label: "TRI" },
] as const

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Plus récents" },
  { value: "oldest", label: "Plus anciens" },
]

interface FiltersBarProps {
  selectedType: string
  selectedTrack: string
  sort: SortOrder
  onTypeChange: (value: string) => void
  onTrackChange: (value: string) => void
  onSortChange: (value: SortOrder) => void
}

function SelectField({
  icon: Icon,
  value,
  onChange,
  ariaLabel,
  children,
}: {
  icon: React.ElementType
  value: string
  onChange: (v: string) => void
  ariaLabel: string
  children: React.ReactNode
}) {
  return (
    <div className="relative flex-1 min-w-[160px]">
      <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="appearance-none w-full bg-white border border-[#E2E8F0] pl-9 pr-9 h-10 text-sm font-medium text-[#1E293B] rounded-xl focus:outline-none focus:border-[#3B82F6] focus:ring-4 focus:ring-[#DBEAFE] shadow-sm transition-all cursor-pointer"
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  )
}

export default function FiltersBar({
  selectedType,
  selectedTrack,
  sort,
  onTypeChange,
  onTrackChange,
  onSortChange,
}: FiltersBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 w-full">
      <SelectField
        icon={Layers}
        value={selectedType}
        onChange={onTypeChange}
        ariaLabel="Filtrer par type"
      >
        {TYPE_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </SelectField>

      <SelectField
        icon={GraduationCap}
        value={selectedTrack}
        onChange={onTrackChange}
        ariaLabel="Filtrer par filière"
      >
        {TRACK_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </SelectField>

      <SelectField
        icon={ArrowUpDown}
        value={sort}
        onChange={(v) => onSortChange(v as SortOrder)}
        ariaLabel="Trier les ressources"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </SelectField>
    </div>
  )
}
