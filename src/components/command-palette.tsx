"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()

  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const COMMANDS = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Events", href: "/dashboard/events" },
    { label: "Marketplace", href: "/dashboard/marketplace" },
  ]

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  )

  const navigate = useCallback((href: string) => {
    router.push(href)
    onClose()
    setQuery("")
    setActive(0)
  }, [router, onClose])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!open) return

      if (e.key === "Escape") {
        onClose()
        return
      }

      if (e.key === "ArrowDown") {
        e.preventDefault()
        setActive((a) => Math.min(a + 1, filtered.length - 1))
      }

      if (e.key === "ArrowUp") {
        e.preventDefault()
        setActive((a) => Math.max(a - 1, 0))
      }

      if (e.key === "Enter" && filtered[active]) {
        navigate(filtered[active].href)
      }
    }

    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, active, filtered, navigate, onClose])

  if (!open) return null

  return (
    <div className="p-4 bg-white rounded-xl shadow-xl">
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
        }}
        placeholder="Search..."
        className="w-full border p-2"
      />

      <div>
        {filtered.length === 0 ? (
          <p>No results</p>
        ) : (
          filtered.map((item, index) => (
            <div
              key={item.href}
              onClick={() => navigate(item.href)}
              style={{
                background: index === active ? "#eee" : "transparent",
                cursor: "pointer",
                padding: "8px"
              }}
            >
              {item.label}
            </div>
          ))
        )}
      </div>
    </div>
  )
}