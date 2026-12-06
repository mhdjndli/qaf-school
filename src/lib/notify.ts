import type { CampEnrolment, Inquiry } from "@/lib/store";

// Emails QAF a copy of every website inquiry, Tuesday waitlist sign-up and
// paid Sunday Camp enrolment, via Resend's HTTP API
// (https://resend.com/docs/api-reference/emails/send-email).
//
// Railway variables:
//   RESEND_API_KEY      required; without it no email is sent
//   INQUIRY_EMAIL_TO    optional; comma-separated, defaults to admin@qafschool.ca
//   INQUIRY_EMAIL_FROM  optional; defaults to an address on qafschool.com,
//                       which must stay verified in Resend

const SITE_URL = "https://qafschool.com";
const SCHOOL_NAME = "QAF School";
const DEFAULT_TO = "admin@qafschool.ca";
const DEFAULT_FROM = "QAF Website <inquiries@qafschool.com>";
const RESEND_ENDPOINT = "https://api.resend.com/emails";
const WAITLIST_PREFIX = "[Tuesday program waitlist]";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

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

export function renderSchoolEmail(email: SchoolEmail) {
  const adminUrl = `${SITE_URL}${email.adminPath}`;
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

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#2D2D2D;line-height:1.5">
<h2 style="margin:0 0 12px;font-size:20px;color:#E07B1A">${escapeHtml(email.heading)}</h2>
<table cellpadding="6" cellspacing="0" style="border-collapse:collapse">
${email.rows
  .map(
    ([label, value]) =>
      `<tr><td style="color:#6b625c;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td><td style="vertical-align:top"><strong>${escapeHtml(value).replace(/\n/g, "<br>")}</strong></td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:16px 0 4px"><a href="${adminUrl}" style="color:#E07B1A">${escapeHtml(email.adminLabel)}</a></p>
${replyLine ? `<p style="margin:0;color:#6b625c">${replyLine}</p>` : ""}
<p style="margin:16px 0 0;color:#9a918b;font-size:12px">${escapeHtml(SCHOOL_NAME)}</p>
</div>`;

  return { subject: oneLine(email.subject), text, html };
}

/** Never throws: the record is already saved, and email is only a copy. */
async function sendSchoolEmail(email: SchoolEmail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`${email.logRef} saved, but no email sent: RESEND_API_KEY is not set`);
    return;
  }

  const to = (process.env.INQUIRY_EMAIL_TO || DEFAULT_TO)
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const from = process.env.INQUIRY_EMAIL_FROM || DEFAULT_FROM;
  const { subject, text, html } = renderSchoolEmail(email);

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": email.idempotencyKey,
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text,
        html,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(
        `${email.logRef} saved, but the email failed (${res.status}): ${detail.slice(0, 300)}`,
      );
    }
  } catch (err) {
    console.error(
      `${email.logRef} saved, but the email failed:`,
      err instanceof Error ? err.message : err,
    );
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

export function sendInquiryNotification(inq: Inquiry, waitlist: boolean) {
  return sendSchoolEmail(inquiryEmail(inq, waitlist));
}

export function sendCampEnrolmentNotification(enr: CampEnrolment) {
  return sendSchoolEmail(campEnrolmentEmail(enr));
}
