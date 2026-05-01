import { createClient } from "@/lib/supabase/client";

export const creditService = {
  async deductCredits(userId: string, amount: number) {
    const supabase = createClient();
    const { data: user } = await supabase.from("profiles").select("credits").eq("id", userId).single();
    
    if (!user || (user.credits || 0) < amount) {
      throw new Error("Crédits insuffisants");
    }

    const { error } = await supabase.from("profiles").update({ credits: user.credits - amount }).eq("id", userId);
    if (error) throw error;
    
    return true;
  },

  async rewardViralShare(userId: string) {
    const supabase = createClient();
    const { data: user } = await supabase.from("profiles").select("credits").eq("id", userId).single();
    
    if (user) {
      await supabase.from("profiles").update({ credits: (user.credits || 0) + 5 }).eq("id", userId);
    }
  }
};
