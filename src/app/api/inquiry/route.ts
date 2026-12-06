import { NextResponse, after } from "next/server";
import { addInquiry, setWaitlisted, type InquirySource } from "@/lib/store";
import { sendInquiryNotification } from "@/lib/notify";

const SOURCES: InquirySource[] = [
  "Google Search",
  "Word of Mouth",
  "Instagram",
  "Other",
];

function str(v: unknown, max = 200): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parentFirstName = str(body.parentFirstName, 80);
  const parentLastName = str(body.parentLastName, 80);
  const email = str(body.email, 200);
  const phone = str(body.phone, 40);
  const childFirstName = str(body.childFirstName, 80);
  const childLastName = str(body.childLastName, 80);
  const childDob = str(body.childDob, 20);
  const expectedStartDate = str(body.expectedStartDate, 20);
  const wantsTour = body.wantsTour === true || body.wantsTour === "yes";
  // Waitlist sign-ups (e.g. the full Tuesday program) skip the inquiry stage.
  const waitlist = body.waitlist === "tuesday";
  const notesRaw = str(body.notes, 2000);
  const notes = waitlist
    ? `[Tuesday program waitlist]${notesRaw ? ` ${notesRaw}` : ""}`
    : notesRaw || null;
  const sourceRaw = str(body.source, 40) as InquirySource;
  const source: InquirySource = SOURCES.includes(sourceRaw) ? sourceRaw : "Other";

  const missing: string[] = [];
  if (!parentFirstName) missing.push("parentFirstName");
  if (!parentLastName) missing.push("parentLastName");
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) missing.push("email");
  if (!phone) missing.push("phone");
  if (!childFirstName) missing.push("childFirstName");
  if (!childLastName) missing.push("childLastName");
  if (!childDob) missing.push("childDob");
  if (!expectedStartDate) missing.push("expectedStartDate");

  if (missing.length) {
    return NextResponse.json(
      { error: "Missing or invalid fields", fields: missing },
      { status: 400 },
    );
  }

  const inquiry = await addInquiry({
    parentFirstName,
    parentLastName,
    email,
    phone,
    childFirstName,
    childLastName,
    childDob,
    expectedStartDate,
    wantsTour,
    notes,
    source,
  });

  if (waitlist) await setWaitlisted(inquiry.id, true);

  // Email QAF a copy once the family has their confirmation, so a slow or
  // failing email never holds up or breaks the form.
  after(() => sendInquiryNotification(inquiry, waitlist));

  return NextResponse.json({ id: inquiry.id }, { status: 201 });
}
