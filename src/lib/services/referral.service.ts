import { createClient } from "@/lib/supabase/client";

export const referralService = {
  async handleSignupReferral(newUserId: string, referralCode?: string) {
    const supabase = createClient();
    
    // Generate unique code for new user
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    await supabase.from("profiles").update({ referral_code: newCode }).eq("id", newUserId);

    if (!referralCode) return;

    const { data: referrer } = await supabase
      .from("profiles")
      .select("id, credits")
      .eq("referral_code", referralCode)
      .single();

    if (!referrer) return;

    // Check if already referred to prevent duplicate
    const { data: existing } = await supabase
      .from("referrals")
      .select("*")
      .eq("referred_id", newUserId)
      .single();

    if (existing) return;

    // Create referral link
    await supabase.from("referrals").insert({
      referrer_id: referrer.id,
      referred_id: newUserId,
      reward_granted: true
    });

    // Reward referrer (+10)
    await supabase.from("profiles")
      .update({ credits: referrer.credits + 10 })
      .eq("id", referrer.id);

    // Reward new user (+5)
    const { data: newUser } = await supabase.from("profiles").select("credits").eq("id", newUserId).single();
    if (newUser) {
      await supabase.from("profiles")
        .update({ credits: (newUser.credits || 0) + 5 })
        .eq("id", newUserId);
    }
  }
};
