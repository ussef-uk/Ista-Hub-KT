"use client";

import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";

import { Header } from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Show nothing while checking auth
  if (loading || !user) {
    return (
      <div className="flex w-full bg-[#F8FAFC] min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 border-2 border-[#38BDF8] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[#94A3B8] font-medium">Chargement…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="flex w-full bg-gradient-to-br from-[#EEF2FF] to-[#DBEAFE] min-h-screen pt-16">
        <Sidebar />
        <div className="flex-1 md:pl-64 flex flex-col items-center py-6 px-4 sm:p-10">
          <div className="w-full max-w-6xl">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
