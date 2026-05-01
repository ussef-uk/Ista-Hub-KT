"use client"
import { Share2, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { creditService } from "@/lib/services/credit.service";
import { useAuth } from "@/lib/auth";

export function ViralShareModal({ url, title, onShare }: { url: string, title: string, onShare?: () => void }) {
  const { user } = useAuth();
  
  const handleReward = async () => {
    if (user) {
      try {
        await creditService.rewardViralShare(user.id);
        toast.success("Bonus reçu !", { description: "+5 crédits ajoutés pour le partage." });
      } catch { }
    }
    if (onShare) onShare();
  };

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    toast.success("Lien copié !", { description: "Prêt à être partagé." });
    handleReward();
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(title + " " + url)}`, "_blank");
    handleReward();
  };

  const shareTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title + " " + url)}`, "_blank");
    handleReward();
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg border">
      <h3 className="font-bold mb-2">Partager & Gagner</h3>
      <p className="text-sm text-gray-500 mb-6">Partagez cette ressource et gagnez +5 crédits.</p>
      <div className="grid grid-cols-3 gap-4">
        <button onClick={shareWhatsApp} className="flex flex-col items-center gap-2 p-3 border rounded-lg hover:bg-gray-50">
           <div className="p-2 bg-green-100 text-green-600 rounded-full"><Share2 size={20}/></div>
           <span className="text-xs font-semibold">WhatsApp</span>
        </button>
        <button onClick={shareTwitter} className="flex flex-col items-center gap-2 p-3 border rounded-lg hover:bg-gray-50">
           <div className="p-2 bg-blue-100 text-blue-600 rounded-full"><Share2 size={20}/></div>
           <span className="text-xs font-semibold">Twitter</span>
        </button>
        <button onClick={copyLink} className="flex flex-col items-center gap-2 p-3 border rounded-lg hover:bg-gray-50">
           <div className="p-2 bg-gray-100 text-gray-600 rounded-full"><LinkIcon size={20}/></div>
           <span className="text-xs font-semibold">Copier</span>
        </button>
      </div>
    </div>
  );
}
