"use client"
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { Copy, Gift, Users } from "lucide-react";
import { toast } from "sonner";

interface ReferralRow {
  id: string;
  referred_id: string;
}

export default function ReferralsPage() {
  const { user, profile } = useAuth();
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);

  useEffect(() => {
    if (user?.id) {
      const fetchReferrals = async () => {
        const supabase = createClient();
        const { data } = await supabase.from("referrals").select("*").eq("referrer_id", user.id);
        setReferrals((data || []) as ReferralRow[]);
      };
      fetchReferrals();
    }
  }, [user]);

  const refLink = `${process.env.NEXT_PUBLIC_SITE_URL}/register?ref=${profile?.referral_code}`;

  const copyLink = () => {
    navigator.clipboard.writeText(refLink);
    toast.success("Lien copié !", { description: "Partagez ce lien avec vos amis." });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Parrainage</h1>
      <p className="text-gray-500">Invitez vos amis et gagnez des crédits pour débloquer des ressources premium.</p>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white p-6 border rounded-xl flex items-center gap-4 shadow-sm">
           <div className="p-3 bg-blue-100 rounded-lg text-blue-600"><Gift size={24}/></div>
           <div><p className="text-sm text-gray-500">Crédits gagnés</p><p className="text-2xl font-bold">{referrals.length * 10}</p></div>
        </div>
        <div className="bg-white p-6 border rounded-xl flex items-center gap-4 shadow-sm">
           <div className="p-3 bg-green-100 rounded-lg text-green-600"><Users size={24}/></div>
           <div><p className="text-sm text-gray-500">Amis invités</p><p className="text-2xl font-bold">{referrals.length}</p></div>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-xl border">
        <h2 className="font-semibold mb-4">Votre lien unique</h2>
        <div className="flex gap-4">
          <input readOnly value={refLink} className="flex-1 px-4 border rounded-lg bg-white" />
          <button onClick={copyLink} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
            <Copy size={18}/> Copier
          </button>
        </div>
      </div>
    </div>
  );
}
