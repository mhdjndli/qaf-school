import { isAdmin } from "@/lib/auth";
import { listInquiries } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * Downloads every school (preschool / JK / SK) inquiry as JSON, for import into
 * the admin of our partner Rooted Faith Islamic Academy (rootedfaith.ca).
 * Tuesday-program waitlist sign-ups stay with QAF and are left out.
 */
export async function GET() {
  if (!(await isAdmin())) {
    return new Response("Unauthorized", { status: 401 });
  }
  const inquiries = (await listInquiries()).filter(
    (i) => !(i.notes ?? "").startsWith("[Tuesday program waitlist]"),
  );
  const date = new Date().toISOString().slice(0, 10);
  return new Response(
    JSON.stringify({ exportedAt: new Date().toISOString(), from: "qafschool.com", inquiries }, null, 2),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="qaf-inquiries-${date}.json"`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}
