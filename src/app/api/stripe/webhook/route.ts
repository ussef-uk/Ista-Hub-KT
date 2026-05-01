export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import Stripe from "stripe";
import { createServiceRoleClient } from "@/lib/supabase/server";

type Plan = "free" | "pro" | "premium";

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

function getWebhookSecret() {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    throw new Error("Missing STRIPE_WEBHOOK_SECRET");
  }
  return process.env.STRIPE_WEBHOOK_SECRET;
}

function log(level: "info" | "error", message: string, meta?: Record<string, unknown>) {
  const payload = meta ? ` ${JSON.stringify(meta)}` : "";
  if (level === "error") console.error(`[stripe-webhook] ${message}${payload}`);
  else console.info(`[stripe-webhook] ${message}${payload}`);
}

function normalizePlan(value: string | undefined): Plan {
  if (value === "pro" || value === "premium") return value;
  return "free";
}

function getCustomerId(customer: Stripe.Checkout.Session["customer"]) {
  if (!customer) return null;
  return typeof customer === "string" ? customer : customer.id;
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const supabaseAdmin = createServiceRoleClient();
  const checkoutType = session.metadata?.checkout_type;

  if (session.mode === "payment" || checkoutType === "marketplace_purchase") {
    const itemId = session.metadata?.item_id;
    const buyerId = session.metadata?.buyer_id || session.client_reference_id || undefined;

    if (!itemId || !buyerId) {
      log("error", "missing marketplace metadata", {
        session_id: session.id,
        has_item_id: Boolean(itemId),
        has_buyer_id: Boolean(buyerId),
      });
      return Response.json({ error: "Missing marketplace metadata" }, { status: 400 });
    }

    const { error } = await supabaseAdmin.from("purchases").upsert(
      {
        buyer_id: buyerId,
        item_id: itemId,
        stripe_checkout_session_id: session.id,
      },
      { onConflict: "buyer_id,item_id" }
    );

    if (error) {
      log("error", "purchase upsert failed", { message: error.message });
      return Response.json({ error: "Database error" }, { status: 500 });
    }

    log("info", "purchase recorded", { buyer_id: buyerId, item_id: itemId });
    return new Response("OK", { status: 200 });
  }

  if (session.mode === "subscription" || checkoutType === "subscription") {
    const userId = session.metadata?.user_id || session.client_reference_id || undefined;
    const plan = normalizePlan(session.metadata?.plan);
    const customerId = getCustomerId(session.customer);

    if (!userId || plan === "free" || !customerId) {
      log("error", "missing subscription metadata", {
        session_id: session.id,
        has_user_id: Boolean(userId),
        plan,
        has_customer: Boolean(customerId),
      });
      return Response.json({ error: "Missing subscription metadata" }, { status: 400 });
    }

    const credits = plan === "pro" ? 100 : 300;
    const { error } = await supabaseAdmin
      .from("profiles")
      .update({
        stripe_customer_id: customerId,
        subscription_status: "active",
        plan,
        credits,
      })
      .eq("id", userId);

    if (error) {
      log("error", "profile subscription update failed", { message: error.message });
      return Response.json({ error: "Database error" }, { status: 500 });
    }

    log("info", "subscription activated", { user_id: userId, plan, credits });
    return new Response("OK", { status: 200 });
  }

  return new Response("OK", { status: 200 });
}

async function updateSubscriptionStatus(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null,
  status: "active" | "past_due" | "canceled"
) {
  const customerId = typeof customer === "string" ? customer : customer?.id;
  if (!customerId) return new Response("OK", { status: 200 });

  const updates =
    status === "canceled"
      ? { subscription_status: status, plan: "free", credits: 0 }
      : { subscription_status: status };

  const { error } = await createServiceRoleClient()
    .from("profiles")
    .update(updates)
    .eq("stripe_customer_id", customerId);

  if (error) {
    log("error", "subscription status update failed", {
      customer: customerId,
      status,
      message: error.message,
    });
    return Response.json({ error: "Database error" }, { status: 500 });
  }

  log("info", "subscription status updated", { customer: customerId, status });
  return new Response("OK", { status: 200 });
}

export async function POST(req: Request): Promise<Response> {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    log("error", "missing stripe-signature header");
    return Response.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, getWebhookSecret());
  } catch (error) {
    const message = error instanceof Error ? error.message : "Signature verification failed";
    log("error", "signature verification failed", { message });
    return Response.json({ error: message }, { status: 400 });
  }

  try {
    log("info", "event received", { type: event.type, id: event.id });

    if (event.type === "checkout.session.completed") {
      return handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
    }

    if (event.type === "invoice.payment_succeeded") {
      const invoice = event.data.object as Stripe.Invoice;
      return updateSubscriptionStatus(invoice.customer, "active");
    }

    if (event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      return updateSubscriptionStatus(invoice.customer, "past_due");
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      return updateSubscriptionStatus(subscription.customer, "canceled");
    }

    return new Response("OK", { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    log("error", "handler error", { message });
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
