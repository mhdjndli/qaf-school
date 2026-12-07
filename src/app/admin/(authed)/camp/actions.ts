"use server";

import { revalidatePath } from "next/cache";
import Stripe from "stripe";
import { requireAdmin } from "@/lib/auth";
import { campPaymentPath } from "@/lib/camp";
import { sendCampPaymentLinkEmail, siteUrl } from "@/lib/notify";
import {
  approveCampApplication,
  declineCampApplication,
  deleteCampApplication,
  getCampApplication,
  markCampPaymentEmailed,
  reopenCampApplication,
  type CampApplication,
} from "@/lib/store";

function idFrom(formData: FormData): string {
  return String(formData.get("id") ?? "");
}

/** Emails an approved family their link and records it when Resend accepts. */
async function emailPaymentLink(app: CampApplication | null): Promise<void> {
  if (!app || app.status !== "approved" || !app.paymentToken) return;
  const link = `${siteUrl()}${campPaymentPath(app.paymentToken)}`;
  if (await sendCampPaymentLinkEmail(app, link)) {
    await markCampPaymentEmailed(app.id);
  }
}

export async function approveCampApplicationAction(formData: FormData) {
  await requireAdmin();
  // Null when it was already approved, so a double click sends one email.
  await emailPaymentLink(await approveCampApplication(idFrom(formData)));
  revalidatePath("/admin/camp");
}

export async function resendCampPaymentLinkAction(formData: FormData) {
  await requireAdmin();
  await emailPaymentLink(await getCampApplication(idFrom(formData)));
  revalidatePath("/admin/camp");
}

export async function declineCampApplicationAction(formData: FormData) {
  await requireAdmin();
  const app = await declineCampApplication(idFrom(formData));
  // A checkout the family already opened could still take payment: close it.
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (app?.checkoutSessionId && secretKey) {
    try {
      await new Stripe(secretKey).checkout.sessions.expire(app.checkoutSessionId);
    } catch {
      // Already expired or completed: nothing left to close.
    }
  }
  revalidatePath("/admin/camp");
}

export async function reopenCampApplicationAction(formData: FormData) {
  await requireAdmin();
  await reopenCampApplication(idFrom(formData));
  revalidatePath("/admin/camp");
}

export async function deleteCampApplicationAction(formData: FormData) {
  await requireAdmin();
  await deleteCampApplication(idFrom(formData));
  revalidatePath("/admin/camp");
}
