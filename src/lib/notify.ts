import type { CampApplication, CampEnrolment, Inquiry } from "@/lib/store";
import { campFit, campFitProblems, CAMP_MONTHLY_CENTS } from "@/lib/camp";

// Email through Resend's HTTP API
// (https://resend.com/docs/api-reference/emails/send-email):
//   - QAF gets a copy of every website inquiry, Tuesday waitlist sign-up,
//     Sunday Camp application and paid Sunday Camp enrolment.
//   - A family whose Sunday Camp application is approved gets their
//     payment link.
//
// Railway variables:
//   RESEND_API_KEY      required; without it no email is sent
//   INQUIRY_EMAIL_TO    optional; comma-separated, defaults to admin@qafschool.ca
//   INQUIRY_EMAIL_FROM  optional; sender of QAF's copies
//   FAMILY_EMAIL_FROM   optional; sender of emails to families
//   SITE_URL            optional; defaults to https://qafschool.com
// Senders must be on qafschool.com, which must stay verified in Resend.

const SCHOOL_NAME = "QAF School";
const SCHOOL_EMAIL = "admin@qafschool.ca";
const SCHOOL_PHONE = "+1 613 600 2619";
const DEFAULT_TO = SCHOOL_EMAIL;
const DEFAULT_FROM = "QAF Website <inquiries@qafschool.com>";
const DEFAULT_FAMILY_FROM = "QAF School <admissions@qafschool.com>";
const RESEND_ENDPOINT = "https://api.resend.com/emails";
const WAITLIST_PREFIX = "[Tuesday program waitlist]";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const ORANGE = "#E07B1A";
const TEXT = "#2D2D2D";

/** The public site's address, for links in emails. */
export function siteUrl(): string {
  return (process.env.SITE_URL || "https://qafschool.com").replace(/\/+$/, "");
}

type Row = [label: string, value: string];

type SchoolEmail = {
  subject: string;
  heading: string;
  rows: Row[];
  adminPath: string;
  adminLabel: string;
  replyTo: string | null;
  /** Resend drops repeats of the same key for 24 hours (webhook retries). */
  idempotencyKey: string;
  /** Names the record in logs without exposing family details. */
  logRef: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function ottawaTime(iso: string): string {
  return new Date(iso).toLocaleString("en-CA", {
    timeZone: "America/Toronto",
    dateStyle: "full",
    timeStyle: "short",
  });
}

function dollars(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-CA", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
  })}`;
}

type ResendResult = { ok: true } | { ok: false; reason: string };

/** Never throws: callers decide what a failure means for them. */
async function postToResend(
  payload: {
    from: string;
    to: string[];
    subject: string;
    text: string;
    html: string;
    reply_to?: string;
  },
  idempotencyKey?: string,
): Promise<ResendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "RESEND_API_KEY is not set" };
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    return { ok: false, reason: `Resend answered ${res.status}: ${detail.slice(0, 300)}` };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

export function renderSchoolEmail(email: SchoolEmail) {
  const adminUrl = `${siteUrl()}${email.adminPath}`;
  const replyLine = email.replyTo
    ? "Reply to this email to answer the parent directly."
    : null;

  const text = [
    email.heading,
    "",
    ...email.rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `${email.adminLabel}: ${adminUrl}`,
    ...(replyLine ? [replyLine] : []),
  ].join("\n");

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:${TEXT};line-height:1.5">
<h2 style="margin:0 0 12px;font-size:20px;color:${ORANGE}">${escapeHtml(email.heading)}</h2>
<table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
${email.rows
  .map(
    ([label, value]) =>
      `<tr><td style="color:#6b625c;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="vertical-align:top"><strong>${escapeHtml(value).replace(/\n/g, "<br>")}</strong></td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:16px 0 4px"><a href="${adminUrl}" style="color:${ORANGE}">${escapeHtml(email.adminLabel)}</a></p>
${replyLine ? `<p style="margin:0;color:#6b625c">${replyLine}</p>` : ""}
<p style="margin:16px 0 0;color:#9a918b;font-size:12px">${escapeHtml(SCHOOL_NAME)}</p>
</div>`;

  return { subject: oneLine(email.subject), text, html };
}

/** Never throws: the record is already saved, and email is only a copy. */
async function sendSchoolEmail(email: SchoolEmail): Promise<void> {
  const to = (process.env.INQUIRY_EMAIL_TO || DEFAULT_TO)
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.INQUIRY_EMAIL_FROM || DEFAULT_FROM;
  const { subject, text, html } = renderSchoolEmail(email);
  const result = await postToResend(
    {
      from,
      to,
      subject,
      text,
      html,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    },
    email.idempotencyKey,
  );
  if (!result.ok) {
    console.error(`${email.logRef} saved, but no email was sent: ${result.reason}`);
  }
}

export function inquiryEmail(inq: Inquiry, waitlist: boolean): SchoolEmail {
  const parent = oneLine(`${inq.parentFirstName} ${inq.parentLastName}`);
  const child = oneLine(`${inq.childFirstName} ${inq.childLastName}`);
  let notes = inq.notes ?? "";
  if (notes.startsWith(WAITLIST_PREFIX)) notes = notes.slice(WAITLIST_PREFIX.length).trim();

  const rows: Row[] = [
    ["Parent", parent],
    ["Email", inq.email],
    ["Phone", inq.phone],
    ["Child", child],
    ["Child's date of birth", inq.childDob],
    // The waitlist form fills these in automatically, so they mean nothing there.
    ...(waitlist
      ? []
      : ([
          ["Expected start", inq.expectedStartDate],
          ["Wants a tour", inq.wantsTour ? "Yes" : "No"],
        ] as Row[])),
    ["Heard about us", inq.source],
    ["Notes", notes || "None"],
    ["Received", ottawaTime(inq.createdAt)],
  ];

  return waitlist
    ? {
        subject: `Tuesday waitlist: ${parent} (${child})`,
        heading: "New Tuesday program waitlist sign-up",
        rows,
        adminPath: "/admin/waitlist",
        adminLabel: "Open the waitlist in the admin",
        replyTo: EMAIL_RE.test(inq.email) ? inq.email : null,
        idempotencyKey: `inquiry-${inq.id}`,
        logRef: `Waitlist sign-up ${inq.id}`,
      }
    : {
        subject: `New inquiry: ${parent} (${child})`,
        heading: "New inquiry from the website",
        rows,
        adminPath: "/admin/inquiry",
        adminLabel: "Open all inquiries in the admin",
        replyTo: EMAIL_RE.test(inq.email) ? inq.email : null,
        idempotencyKey: `inquiry-${inq.id}`,
        logRef: `Inquiry ${inq.id}`,
      };
}

export function campApplicationEmail(app: CampApplication): SchoolEmail {
  const parent = oneLine(`${app.parentFirstName} ${app.parentLastName}`);
  const child = oneLine(`${app.childFirstName} ${app.childLastName}`);
  const fit = campFit(app.childDob, app.childGender);
  const problems = campFitProblems(fit);
  const age = fit.age === null ? "age unknown" : `age ${fit.age}`;

  return {
    subject: `Sunday Camp application: ${parent} (${child}, ${age})${
      problems.length ? " · outside the camp rules" : ""
    }`,
    heading: "New Sunday Camp application",
    rows: [
      ["Parent", parent],
      ["Email", app.email],
      ["Phone", app.phone],
      ["Child", child],
      ["Boy or girl", app.childGender === "girl" ? "Girl" : "Boy"],
      ["Date of birth", `${app.childDob} (${age})`],
      [
        "Camp rules (boys 8–15)",
        problems.length ? `Does not fit: ${problems.join(", ")}` : "Fits",
      ],
      ["Heard about us", app.source],
      ["Notes", app.notes || "None"],
      ["Received", ottawaTime(app.createdAt)],
    ],
    adminPath: "/admin/camp",
    adminLabel: "Approve or decline it in the admin",
    replyTo: EMAIL_RE.test(app.email) ? app.email : null,
    idempotencyKey: `camp-application-${app.id}`,
    logRef: `Sunday Camp application ${app.id}`,
  };
}

export function campEnrolmentEmail(enr: CampEnrolment): SchoolEmail {
  const parent = oneLine(enr.parentName);
  const plan = enr.plan === "annual" ? "Annual" : "Monthly";
  const amount = (enr.amountCents / 100).toLocaleString("en-CA", {
    style: "currency",
    currency: enr.currency || "CAD",
  });

  return {
    subject: `New Sunday Camp enrolment: ${parent} (${plan})`,
    heading: "New Sunday Camp enrolment, paid on Stripe",
    rows: [
      ["Parent", parent],
      ["Email", enr.email],
      ["Phone", enr.phone ?? "Not given"],
      ["Child", enr.childName ? oneLine(enr.childName) : "Not given"],
      ["Plan", plan],
      ["Paid", `${amount} ${enr.currency}`],
      ["Received", ottawaTime(enr.createdAt)],
    ],
    adminPath: "/admin/camp",
    adminLabel: "Open Sunday Camp enrolments in the admin",
    replyTo: EMAIL_RE.test(enr.email) ? enr.email : null,
    idempotencyKey: `camp-${enr.stripeSessionId}`,
    logRef: `Sunday Camp enrolment ${enr.id}`,
  };
}

/** The email an approved family gets, with the link that opens Stripe. */
export function campPaymentLinkEmail(app: CampApplication, link: string) {
  const parent = oneLine(app.parentFirstName);
  const child = oneLine(app.childFirstName);
  const price = dollars(CAMP_MONTHLY_CENTS);
  const subject = oneLine(`${child}'s place at QAF Sunday Camp is approved`);

  const paragraphs = [
    `Assalamu alaikum ${parent},`,
    `Good news: ${child} has been approved for QAF Sunday Camp, every Sunday from 11 AM to 3 PM at 900 Dynes Rd, Ottawa.`,
    `To confirm the spot, set up the ${price} monthly tuition through Stripe's secure checkout:`,
  ];
  const closing = [
    `The first ${price} payment is taken at checkout, then the same amount on that date each month. It's month to month, with no long-term commitment.`,
    `Questions? Reply to this email or call us at ${SCHOOL_PHONE}.`,
  ];

  const text = [
    ...paragraphs.flatMap((p) => [p, ""]),
    link,
    "",
    ...closing.flatMap((p) => [p, ""]),
    SCHOOL_NAME,
  ].join("\n");

  const p = (s: string) => `<p style="margin:0 0 14px">${escapeHtml(s)}</p>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:${TEXT};line-height:1.6;max-width:560px">
${paragraphs.map(p).join("\n")}
<p style="margin:20px 0 24px"><a href="${escapeHtml(link)}" style="display:inline-block;background:${ORANGE};color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:8px">Complete ${escapeHtml(child)}'s enrolment</a></p>
<p style="margin:0 0 14px;color:#6b625c;font-size:13px">If the button doesn't work, open this link: <a href="${escapeHtml(link)}" style="color:${ORANGE}">${escapeHtml(link)}</a></p>
${closing.map(p).join("\n")}
<p style="margin:16px 0 0">${escapeHtml(SCHOOL_NAME)}</p>
</div>`;

  return { subject, text, html };
}

export function sendInquiryNotification(inq: Inquiry, waitlist: boolean) {
  return sendSchoolEmail(inquiryEmail(inq, waitlist));
}

export function sendCampApplicationNotification(app: CampApplication) {
  return sendSchoolEmail(campApplicationEmail(app));
}

export function sendCampEnrolmentNotification(enr: CampEnrolment) {
  return sendSchoolEmail(campEnrolmentEmail(enr));
}

/** Emails an approved family their payment link; true when Resend accepted it. */
export async function sendCampPaymentLinkEmail(
  app: CampApplication,
  link: string,
): Promise<boolean> {
  const { subject, text, html } = campPaymentLinkEmail(app, link);
  const result = await postToResend({
    from: process.env.FAMILY_EMAIL_FROM || DEFAULT_FAMILY_FROM,
    to: [app.email],
    subject,
    text,
    html,
    reply_to: SCHOOL_EMAIL,
  });
  if (!result.ok) {
    console.error(
      `Sunday Camp application ${app.id}: the payment link was not emailed: ${result.reason}`,
    );
  }
  return result.ok;
}
