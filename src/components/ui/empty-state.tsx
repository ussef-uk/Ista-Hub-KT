"use client";
import Link from "next/link";
import { LucideIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaLabel?: string;
  ctaHref?: string;
  onCtaClick?: () => void;
}

export function EmptyState({ icon: Icon, title, description, ctaLabel, ctaHref, onCtaClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Node network decorative svg */}
      <div className="relative mb-8">
        <svg width="120" height="80" viewBox="0 0 120 80" fill="none" className="opacity-20 absolute -top-6 -left-10 pointer-events-none">
          <circle cx="10" cy="10" r="3" fill="#38BDF8" />
          <circle cx="60" cy="20" r="3" fill="#38BDF8" />
          <circle cx="110" cy="10" r="3" fill="#38BDF8" />
          <circle cx="30" cy="60" r="3" fill="#38BDF8" />
          <circle cx="90" cy="60" r="3" fill="#38BDF8" />
          <line x1="10" y1="10" x2="60" y2="20" stroke="#38BDF8" strokeWidth="1" />
          <line x1="60" y1="20" x2="110" y2="10" stroke="#38BDF8" strokeWidth="1" />
          <line x1="60" y1="20" x2="30" y2="60" stroke="#38BDF8" strokeWidth="1" />
          <line x1="60" y1="20" x2="90" y2="60" stroke="#38BDF8" strokeWidth="1" />
          <line x1="30" y1="60" x2="90" y2="60" stroke="#38BDF8" strokeWidth="1" />
        </svg>
        <div className="h-16 w-16 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mx-auto relative">
          <Icon className="h-7 w-7 text-[#94A3B8]" />
        </div>
      </div>

      <h3 className="text-lg font-bold text-[#0F172A] mb-2">{title}</h3>
      <p className="text-sm text-[#64748B] max-w-xs leading-relaxed mb-6">{description}</p>

      {ctaLabel && (ctaHref ? (
        <Link
          href={ctaHref}
          className={buttonVariants({ className: "bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl px-6 h-10 font-bold shadow-sm" })}
        >
          {ctaLabel}
        </Link>
      ) : (
        <button
          onClick={onCtaClick}
          className={buttonVariants({ className: "bg-[#38BDF8] hover:bg-[#0EA5E9] text-white rounded-xl px-6 h-10 font-bold shadow-sm" })}
        >
          {ctaLabel}
        </button>
      ))}
    </div>
  );
}
