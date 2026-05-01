"use client";
import { BookOpen, Check, X, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function AdminPanel() {
  return (
    <div className="flex flex-col gap-10 py-10 max-w-6xl mx-auto w-full">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#FCA5A5] text-[#EF4444] shadow-sm">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-[#0F172A] tracking-tight">Panneau d&apos;Administration</h1>
        </div>
        <p className="text-[#64748B] text-lg font-medium">Gérez les approbations de ressources et les accès des étudiants ISTA.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
        {/* Resources Approval */}
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-[#E2E8F0] shadow-sm">
          <h2 className="text-xl font-bold text-[#0F172A] mb-8 pb-4 border-b border-[#E2E8F0]">Approbation des Ressources</h2>
          <div className="flex flex-col gap-4">
            {[1, 2].map(i => (
              <motion.div whileHover={{ y: -2 }} key={i} className="flex justify-between items-center p-5 rounded-[1.25rem] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5F5] hover:shadow-md transition-all">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shrink-0 border border-[#E2E8F0] shadow-sm">
                    <BookOpen className="h-5 w-5 text-[#38BDF8]" />
                  </div>
                  <div>
                    <h4 className="text-[#0F172A] font-bold text-[15px] mb-1">TP Réseaux Informatiques</h4>
                    <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">Youbi M. • PDF</p>
                  </div>
                </div>
                <div className="flex gap-2.5">
                  <Button size="icon" className="h-10 w-10 bg-[#ECFDF5] hover:bg-[#10B981] text-[#10B981] hover:text-white rounded-xl transition-all border border-[#10B981]/20 hover:scale-105 shadow-none">
                    <Check className="h-5 w-5" />
                  </Button>
                  <Button size="icon" className="h-10 w-10 bg-[#FEF2F2] hover:bg-[#EF4444] text-[#EF4444] hover:text-white rounded-xl transition-all border border-[#EF4444]/20 hover:scale-105 shadow-none">
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Users Management */}
        <div className="bg-white p-6 md:p-8 rounded-[1.5rem] border border-[#E2E8F0] shadow-sm">
          <h2 className="text-xl font-bold text-[#0F172A] mb-8 pb-4 border-b border-[#E2E8F0]">Gestion des Utilisateurs</h2>
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <motion.div whileHover={{ y: -2 }} key={i} className="flex justify-between items-center p-5 rounded-[1.25rem] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5F5] hover:shadow-md transition-all">
                <div className="flex flex-col">
                  <h4 className="text-[#0F172A] font-bold text-[15px] mb-1">Saida O.</h4>
                  <p className="text-[#64748B] text-sm font-medium">Dev Digital 2A</p>
                </div>
                <Button variant="outline" className="bg-white h-10 px-5 text-[#EF4444] hover:bg-[#FEF2F2] border-[#E2E8F0] hover:border-[#FCA5A5] rounded-xl transition-all font-bold shadow-sm hover:translate-y-[-1px]">
                  Révoquer
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
