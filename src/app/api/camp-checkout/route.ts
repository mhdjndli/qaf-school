import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { CAMP_MONTHLY_CENTS, campPaymentPath, isCampPaymentToken } from "@/lib/camp";
import { getCampApplicationByToken, setCampCheckoutSession } from "@/lib/store";

const MONTHLY_LINE_ITEM = {
  price_data: {
    currency: "cad",
    unit_amount: CAMP_MONTHLY_CENTS,
    recurring: { interval: "month" as const },
    product_data: {
      name: "QAF Sunday Camp — Monthly",
      description:
        "Sundays 11 AM–3 PM · Quran, Arabic, Math & STEM, soccer · Boys 8–15",
    },
  },
  quantity: 1,
};

/**
 * Opens Stripe checkout for an approved Sunday Camp application. Only the
 * secret link emailed to the family can start it: there is no way to pay
 * without an approved application.
 */
export async function POST(req: NextRequest) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Payments are not configured yet." },
      { status: 503 },
    );
  }

  let token: unknown;
  try {
    token = (await req.json())?.token;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!isCampPaymentToken(token)) {
    return NextResponse.json(
      { error: "This payment link isn't valid." },
      { status: 400 },
    );
  }

  const app = await getCampApplicationByToken(token);
  if (app?.status === "paid") {
    return NextResponse.json(
      { error: "This enrolment is already paid. Thank you!" },
      { status: 409 },
    );
  }
  if (!app || app.status !== "approved") {
    return NextResponse.json(
      { error: "This payment link is no longer active. Please contact QAF." },
      { status: 404 },
    );
  }

  const stripe = new Stripe(secretKey);

  // Reuse a checkout the family already opened, so a second click or a
  // second tab can't start a second subscription.
  if (app.checkoutSessionId) {
    try {
      const existing = await stripe.checkout.sessions.retrieve(
        app.checkoutSessionId,
      );
      if (existing.status === "open" && existing.url) {
        return NextResponse.json({ url: existing.url });
      }
      if (existing.status === "complete") {
        return NextResponse.json(
          { error: "Your payment went through. We're finishing your enrolment." },
          { status: 409 },
        );
      }
    } catch (err) {
      console.error("camp-checkout: could not reuse the earlier session:", err);
    }
  }

  const origin =
    req.headers.get("origin") ?? process.env.SITE_URL ?? "https://qafschool.com";
  const metadata = {
    program: "sunday-camp",
    plan: "monthly",
    applicationId: app.id,
  };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [MONTHLY_LINE_ITEM],
      customer_email: app.email,
      client_reference_id: app.id,
      metadata,
      subscription_data: { metadata },
      success_url: `${origin}/sunday-camp/thanks?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${campPaymentPath(token)}?canceled=1`,
    });
    await setCampCheckoutSession(app.id, session.id);
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("camp-checkout error:", err);
    return NextResponse.json(
      { error: "Could not start checkout. Please try again." },
      { status: 500 },
    );
  }
}
