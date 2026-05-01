export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import Stripe from "stripe";
import {
  createServiceRoleClient,
  getAuthenticatedUser,
  getSiteUrl,
} from "@/lib/supabase/server";

type Plan = "pro" | "premium";

interface CheckoutPayload {
  itemId?: unknown;
  plan?: unknown;
  priceId?: unknown;
}

interface MarketplaceItem {
  id: string;
  title: string;
  price: number | string;
  user_id: string | null;
}

let stripeClient: Stripe | null = null;

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("Missing STRIPE_SECRET_KEY");
  }

  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-04-22.dahlia",
  });

  return stripeClient;
}

function normalizePlan(value: unknown): Plan | null {
  return value === "pro" || value === "premium" ? value : null;
}

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(req: Request) {
  try {
    const { user, error: authError } = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json(
        { error: authError || "Unauthorized" },
        { status: 401 }
      );
    }

    const payload = (await req.json()) as CheckoutPayload;
    const stripe = getStripe();
    const siteUrl = getSiteUrl();

    const priceId = readString(payload.priceId);
    if (priceId) {
      const plan = normalizePlan(payload.plan);
      if (!plan) {
        return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: "subscription",
        success_url: `${siteUrl}/dashboard?checkout=success`,
        cancel_url: `${siteUrl}/pricing?checkout=cancelled`,
        client_reference_id: user.id,
        customer_email: user.email ?? undefined,
        metadata: {
          checkout_type: "subscription",
          plan,
          price_id: priceId,
          user_id: user.id,
        },
      });

      return NextResponse.json({ url: session.url });
    }

    const itemId = readString(payload.itemId);
    if (itemId) {
      const supabaseAdmin = createServiceRoleClient();
      const { data: item, error: itemError } = await supabaseAdmin
        .from("marketplace")
        .select("id,title,price,user_id")
        .eq("id", itemId)
        .single<MarketplaceItem>();

      if (itemError || !item) {
        return NextResponse.json(
          { error: "Marketplace item not found" },
          { status: 404 }
        );
      }

      if (item.user_id === user.id) {
        return NextResponse.json({ owned: true });
      }

      const { data: existingPurchase, error: purchaseLookupError } =
        await supabaseAdmin
          .from("purchases")
          .select("id")
          .eq("buyer_id", user.id)
          .eq("item_id", item.id)
          .maybeSingle();

      if (purchaseLookupError) {
        return NextResponse.json(
          { error: "Could not verify purchase status" },
          { status: 500 }
        );
      }

      if (existingPurchase) {
        return NextResponse.json({ owned: true });
      }

      const unitAmount = Math.round(Number(item.price) * 100);
      if (!Number.isFinite(unitAmount) || unitAmount <= 0) {
        return NextResponse.json({ error: "Invalid item price" }, { status: 400 });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "mad",
              product_data: { name: item.title },
              unit_amount: unitAmount,
            },
            quantity: 1,
          },
        ],
        success_url: `${siteUrl}/dashboard/marketplace?purchase=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl}/dashboard/marketplace?purchase=cancelled`,
        client_reference_id: user.id,
        metadata: {
          checkout_type: "marketplace_purchase",
          buyer_id: user.id,
          item_id: item.id,
          seller_id: item.user_id ?? "",
        },
      });

      return NextResponse.json({ url: session.url });
    }

    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    console.error("Stripe Checkout Error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
