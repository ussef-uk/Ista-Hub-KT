"use client"

import { useState } from "react";
import { useAuth } from "@/lib/auth";

type Plan = "pro" | "premium";

interface CheckoutResponse {
  error?: string;
  url?: string;
}

const proPriceId =
  process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID ||
  process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO_ID ||
  "";
const premiumPriceId =
  process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID ||
  process.env.NEXT_PUBLIC_STRIPE_PRICE_PREMIUM_ID ||
  "";

export default function PricingPage() {
  const { user, profile, session } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (plan: Plan, priceId: string) => {
    if (!user || !session?.access_token) {
      alert("Please log in to subscribe");
      return;
    }

    if (!priceId) {
      alert("Stripe price ID is not configured for this plan.");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ plan, priceId }),
      });
      const data = (await res.json()) as CheckoutResponse;
      if (!res.ok) {
        alert(data.error || "Checkout failed.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      alert("Checkout failed.");
    } finally {
      setLoading(false);
    }
  };

  const isPro = profile?.plan === "pro";
  const isPremium = profile?.plan === "premium";

  return (
    <div className="max-w-6xl mx-auto py-20 px-8">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-gray-500 max-w-xl mx-auto">Scale your usage as you grow. Start for free and upgrade when you need more power.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* FREE */}
        <div className="border rounded-2xl p-8 flex flex-col relative bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition">
          <h2 className="text-2xl font-bold mb-2">Free</h2>
          <p className="text-gray-500 mb-6">Essential features for students.</p>
          <div className="mb-6"><span className="text-4xl font-bold">$0</span><span className="text-gray-500">/mo</span></div>
          <ul className="mb-8 space-y-4 flex-1">
            <li className="flex items-center gap-2">✓ Browse all resources</li>
            <li className="flex items-center gap-2">✓ Read marketplace items</li>
            <li className="flex items-center gap-2">✓ 0 credits</li>
          </ul>
          <button disabled className="w-full py-3 rounded-lg bg-gray-100 text-gray-500 font-medium">
            {profile?.plan === "free" ? "Current Plan" : "Downgrade in settings"}
          </button>
        </div>

        {/* PRO */}
        <div className="border border-blue-500 rounded-2xl p-8 flex flex-col relative shadow-md bg-blue-50/10 scale-105">
          <div className="absolute top-0 right-8 transform -translate-y-1/2 bg-blue-500 text-white px-3 py-1 text-sm rounded-full font-bold">Popular</div>
          <h2 className="text-2xl font-bold mb-2">Pro</h2>
          <p className="text-gray-500 mb-6">For active contributors & sellers.</p>
          <div className="mb-6"><span className="text-4xl font-bold">$15</span><span className="text-gray-500">/mo</span></div>
          <ul className="mb-8 space-y-4 flex-1">
             <li className="flex items-center gap-2">✓ Everything in Free</li>
             <li className="flex items-center gap-2">✓ Post to Marketplace</li>
             <li className="flex items-center gap-2">✓ Upload custom resources</li>
             <li className="flex items-center gap-2">✓ 100 credits/mo</li>
          </ul>
          <button 
            disabled={loading || isPro || !proPriceId}
            onClick={() => handleSubscribe("pro", proPriceId)}
            className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isPro ? "Current Plan" : proPriceId ? "Subscribe to Pro" : "Configure Pro price"}
          </button>
        </div>

        {/* PREMIUM */}
        <div className="border rounded-2xl p-8 flex flex-col relative bg-white dark:bg-gray-900 shadow-sm hover:shadow-md transition">
          <h2 className="text-2xl font-bold mb-2">Premium</h2>
          <p className="text-gray-500 mb-6">Full platform access + priority.</p>
          <div className="mb-6"><span className="text-4xl font-bold">$30</span><span className="text-gray-500">/mo</span></div>
          <ul className="mb-8 space-y-4 flex-1">
             <li className="flex items-center gap-2">✓ Everything in Pro</li>
             <li className="flex items-center gap-2">✓ Premium Resources tier</li>
             <li className="flex items-center gap-2">✓ Early access to Events</li>
             <li className="flex items-center gap-2">✓ 300 credits/mo</li>
          </ul>
          <button 
            disabled={loading || isPremium || !premiumPriceId}
            onClick={() => handleSubscribe("premium", premiumPriceId)}
            className="w-full py-3 rounded-lg bg-gray-900 dark:bg-white dark:text-black text-white font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            {isPremium ? "Current Plan" : premiumPriceId ? "Subscribe to Premium" : "Configure Premium price"}
          </button>
        </div>
      </div>
    </div>
  );
}
