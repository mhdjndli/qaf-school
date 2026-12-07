import { NextResponse, after } from "next/server";
import { addCampApplication, type InquirySource } from "@/lib/store";
import { ageInYears, isChildGender } from "@/lib/camp";
import { sendCampApplicationNotification } from "@/lib/notify";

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

/**
 * A family applies for Sunday Camp. Nothing is charged here: an admin
 * reviews the application, and approving it emails the family a payment link.
 */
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
  const childGender = body.childGender;
  const notes = str(body.notes, 2000) || null;
  const sourceRaw = str(body.source, 40) as InquirySource;
  const source: InquirySource = SOURCES.includes(sourceRaw) ? sourceRaw : "Other";

  const missing: string[] = [];
  if (!parentFirstName) missing.push("parentFirstName");
  if (!parentLastName) missing.push("parentLastName");
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) missing.push("email");
  if (!phone) missing.push("phone");
  if (!childFirstName) missing.push("childFirstName");
  if (!childLastName) missing.push("childLastName");
  const age = ageInYears(childDob);
  if (age === null || age > 25) missing.push("childDob");
  if (!isChildGender(childGender)) missing.push("childGender");

  if (missing.length || !isChildGender(childGender)) {
    const error = missing.includes("email")
      ? "Please enter a valid email address."
      : missing.includes("childDob")
        ? "Please check your child's date of birth."
        : "Please fill in every required field.";
    return NextResponse.json({ error, fields: missing }, { status: 400 });
  }

  const application = await addCampApplication({
    parentFirstName,
    parentLastName,
    email,
    phone,
    childFirstName,
    childLastName,
    childDob,
    childGender,
    source,
    notes,
  });

  // Email QAF a copy once the family has their confirmation, so a slow or
  // failing email never holds up or breaks the form.
  after(() => sendCampApplicationNotification(application));

  return NextResponse.json({ id: application.id }, { status: 201 });
}
