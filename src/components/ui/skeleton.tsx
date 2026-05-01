import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn("skeleton-shimmer rounded-lg", className)} />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col gap-4">
      <div className="skeleton-shimmer h-11 w-11 rounded-xl" />
      <div className="flex flex-col gap-2">
        <div className="skeleton-shimmer h-4 w-3/4 rounded-lg" />
        <div className="skeleton-shimmer h-3 w-full rounded-lg" />
        <div className="skeleton-shimmer h-3 w-5/6 rounded-lg" />
      </div>
      <div className="flex justify-between items-center pt-3 border-t border-[#E2E8F0] mt-auto">
        <div className="skeleton-shimmer h-7 w-24 rounded-lg" />
        <div className="skeleton-shimmer h-8 w-8 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonEventCard() {
  return (
    <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col gap-4">
      <div className="flex justify-between">
        <div className="skeleton-shimmer h-14 w-14 rounded-xl" />
        <div className="skeleton-shimmer h-6 w-20 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-5 w-3/4 rounded-lg" />
      <div className="flex flex-col gap-2">
        <div className="skeleton-shimmer h-3 w-2/3 rounded-lg" />
        <div className="skeleton-shimmer h-3 w-1/2 rounded-lg" />
        <div className="skeleton-shimmer h-3 w-3/5 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-1.5 w-full rounded-full mt-1" />
      <div className="skeleton-shimmer h-10 w-full rounded-xl mt-auto" />
    </div>
  );
}

export function SkeletonServiceCard() {
  return (
    <div className="bg-white p-6 rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col gap-4">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className="skeleton-shimmer h-10 w-10 rounded-full" />
          <div className="skeleton-shimmer h-4 w-24 rounded-lg" />
        </div>
        <div className="skeleton-shimmer h-6 w-16 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-5 w-4/5 rounded-lg" />
      <div className="flex flex-col gap-2">
        <div className="skeleton-shimmer h-3 w-full rounded-lg" />
        <div className="skeleton-shimmer h-3 w-full rounded-lg" />
        <div className="skeleton-shimmer h-3 w-3/4 rounded-lg" />
      </div>
      <div className="skeleton-shimmer h-4 w-28 rounded-lg" />
      <div className="skeleton-shimmer h-10 w-full rounded-xl mt-auto" />
    </div>
  );
}
