import { promises as fs } from "fs";
import path from "path";
import { randomBytes, randomUUID } from "crypto";
import { Pool, type QueryResultRow } from "pg";
import type { ChildGender } from "./camp";

export type InquirySource =
  | "Google Search"
  | "Word of Mouth"
  | "Instagram"
  | "Other";

export type EnrolmentType = "full_time" | "part_time";

/** Program a family is inquiring about. Older inquiries have none (null). */
export type ProgramChoice = "preschool" | "jk" | "sk";

export const PROGRAM_LABELS: Record<ProgramChoice, string> = {
  preschool: "Preschool (2.5\u20134)",
  jk: "Junior Kindergarten",
  sk: "Senior Kindergarten",
};

export function isProgramChoice(v: unknown): v is ProgramChoice {
  return v === "preschool" || v === "jk" || v === "sk";
}

export type Inquiry = {
  id: string;
  createdAt: string;
  parentFirstName: string;
  parentLastName: string;
  email: string;
  phone: string;
  childFirstName: string;
  childLastName: string;
  childDob: string;
  expectedStartDate: string;
  wantsTour: boolean;
  notes: string | null;
  source: InquirySource;
  waitlistedAt: string | null;
  enrolledAt: string | null;
  paidSupplyAt: string | null;
  enrolmentType: EnrolmentType | null;
  monthlyFeeCents: number | null;
  /** YYYY-MM-DD the child withdrew from enrolment; null while active. */
  withdrawnOn: string | null;
  program: ProgramChoice | null;
};

export type NewInquiryInput = Omit<
  Inquiry,
  | "id"
  | "createdAt"
  | "waitlistedAt"
  | "enrolledAt"
  | "paidSupplyAt"
  | "enrolmentType"
  | "monthlyFeeCents"
  | "withdrawnOn"
  | "program"
> &
  Partial<Pick<Inquiry, "enrolmentType" | "monthlyFeeCents" | "program">>;

export type StudentDocumentKind = "handbook" | "invoice" | "payment";

export type StudentDocument = {
  id: string;
  inquiryId: string;
  kind: StudentDocumentKind;
  label: string;
  amountCents: number | null;
  docDate: string | null;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type NewStudentDocumentInput = Omit<StudentDocument, "id" | "createdAt">;

export type EmailTemplate = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseCategory =
  | "salary"
  | "rent"
  | "utilities"
  | "supplies"
  | "food"
  | "insurance"
  | "other";

export type Expense = {
  id: string;
  name: string;
  category: ExpenseCategory;
  monthlyAmountCents: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExpenseInput = Pick<
  Expense,
  "name" | "category" | "monthlyAmountCents" | "notes"
>;

export type CampPlan = "monthly" | "annual";

export type CampEnrolment = {
  id: string;
  createdAt: string;
  parentName: string;
  email: string;
  phone: string | null;
  childName: string | null;
  plan: CampPlan;
  amountCents: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId: string | null;
};

/**
 * pending: waiting for an admin. approved: the family was emailed a payment
 * link. declined: not offered a place. paid: Stripe confirmed the payment.
 */
export type CampApplicationStatus = "pending" | "approved" | "declined" | "paid";

export type CampApplication = {
  id: string;
  createdAt: string;
  parentFirstName: string;
  parentLastName: string;
  email: string;
  phone: string;
  childFirstName: string;
  childLastName: string;
  childDob: string;
  childGender: ChildGender;
  source: InquirySource;
  notes: string | null;
  status: CampApplicationStatus;
  /** When an admin approved or declined it. */
  reviewedAt: string | null;
  /** Secret in the family's payment link; set when approved. */
  paymentToken: string | null;
  /** When Resend last accepted the payment-link email. */
  paymentEmailedAt: string | null;
  /** The latest Stripe Checkout session opened from the payment link. */
  checkoutSessionId: string | null;
  paidAt: string | null;
};

export type NewCampApplicationInput = Pick<
  CampApplication,
  | "parentFirstName"
  | "parentLastName"
  | "email"
  | "phone"
  | "childFirstName"
  | "childLastName"
  | "childDob"
  | "childGender"
  | "source"
  | "notes"
>;

const SEED_TEMPLATES: Array<Pick<EmailTemplate, "title" | "body">> = [
  {
    title: "We received your inquiry — seat available",
    body: `Dear {parent},

Thank you for your inquiry with QAF School. We are delighted to let you know that we have an available seat for {child}.

To help you decide, we'd love to invite you for a tour. Please choose one of the following times:
- Option 1: {tour_time_1}
- Option 2: {tour_time_2}
- Option 3: {tour_time_3}

After the tour, if you decide to enrol {child}, the next steps are:

1. Submit the required documents.
2. Sign the enrolment agreement.
3. Receive the parent handbook and the year's calendar.
4. Pay the $190 resource fee to reserve the seat:
   https://buy.stripe.com/bJe7sM5CI86W1Y67tKefC0v
5. During the first week of August, set up your September payment. You may either:
   - Subscribe to monthly payments:
     https://buy.stripe.com/14AdRaaX2af4cCKdS8efC0w
   - Or pay for the full year and receive one month's fees waived:
     https://buy.stripe.com/6oU6oI4yE0Eu0U2dS8efC0x

We look forward to welcoming your family.

Warm regards,
QAF School Admissions`,
  },
  {
    title: "Parent handbook + year's calendar",
    body: `Dear {parent},

As promised, please find below the Parent Handbook and our Year's Calendar. Both are shared via Google Drive.

- Parent Handbook: {handbook_url}
- Year's Calendar: {calendar_url}

Please review both carefully and let us know if you have any questions.

Warm regards,
QAF School`,
  },
  {
    title: "We received your inquiry — added to waitlist",
    body: `Dear {parent},

Thank you for your inquiry with QAF School. We are currently at full capacity, so we've added {child} to our waiting list. We will reach out to you as soon as a spot becomes available.

In the meantime, please don't hesitate to contact us with any questions.

Warm regards,
QAF School Admissions`,
  },
];

// -------------------- backend selection --------------------
// Postgres is used whenever DATABASE_URL is set (Railway provides it
// automatically). Otherwise we fall back to a local JSON file so
// development without a database still works.

const DATABASE_URL = process.env.DATABASE_URL;
export const USE_PG = Boolean(DATABASE_URL);

// -------------------- Postgres backend --------------------

type GlobalWithPool = typeof globalThis & { __qafPgPool?: Pool };

function getPool(): Pool {
  const g = globalThis as GlobalWithPool;
  if (!g.__qafPgPool) {
    g.__qafPgPool = new Pool({
      connectionString: DATABASE_URL,
      ssl:
        process.env.PGSSLMODE === "disable"
          ? undefined
          : { rejectUnauthorized: false },
    });
  }
  return g.__qafPgPool;
}

let pgReady: Promise<void> | null = null;

function ensurePg(): Promise<void> {
  if (!pgReady) {
    pgReady = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS inquiries (
          id UUID PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          parent_first_name TEXT NOT NULL,
          parent_last_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          child_first_name TEXT NOT NULL,
          child_last_name TEXT NOT NULL,
          child_dob TEXT NOT NULL,
          expected_start_date TEXT NOT NULL,
          wants_tour BOOLEAN NOT NULL,
          notes TEXT,
          source TEXT NOT NULL,
          waitlisted_at TIMESTAMPTZ,
          enrolled_at TIMESTAMPTZ,
          paid_supply_at TIMESTAMPTZ
        );
      `);
      await pool.query(
        `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS enrolment_type TEXT`,
      );
      await pool.query(
        `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS monthly_fee_cents INTEGER`,
      );
      await pool.query(
        `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS withdrawn_on TEXT`,
      );
      await pool.query(
        `ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS program TEXT`,
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS student_documents (
          id UUID PRIMARY KEY,
          inquiry_id UUID NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
          kind TEXT NOT NULL,
          label TEXT NOT NULL,
          amount_cents INTEGER,
          doc_date TEXT,
          filename TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          data BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS student_documents_inquiry_idx
           ON student_documents (inquiry_id)`,
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS templates (
          id UUID PRIMARY KEY,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS camp_enrolments (
          id UUID PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          parent_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          child_name TEXT,
          plan TEXT NOT NULL,
          amount_cents INTEGER NOT NULL,
          currency TEXT NOT NULL,
          stripe_session_id TEXT NOT NULL UNIQUE,
          stripe_subscription_id TEXT
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS camp_applications (
          id UUID PRIMARY KEY,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          parent_first_name TEXT NOT NULL,
          parent_last_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          child_first_name TEXT NOT NULL,
          child_last_name TEXT NOT NULL,
          child_dob TEXT NOT NULL,
          child_gender TEXT NOT NULL,
          source TEXT NOT NULL,
          notes TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          reviewed_at TIMESTAMPTZ,
          payment_token TEXT UNIQUE,
          payment_emailed_at TIMESTAMPTZ,
          checkout_session_id TEXT,
          paid_at TIMESTAMPTZ
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS expenses (
          id UUID PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          monthly_amount_cents INTEGER NOT NULL,
          notes TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      // Dawrat (short courses): students get a parent access code, and
      // each day has an attendance/report row plus photos. A photo with a
      // NULL student_id is shared with every non-absent student that day.
      await pool.query(`
        CREATE TABLE IF NOT EXISTS dawrat (
          id UUID PRIMARY KEY,
          name TEXT NOT NULL,
          start_date TEXT,
          end_date TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      // Which days of the week a Dawra meets (0 = Sunday). start_date and
      // end_date are no longer used but kept so old data isn't lost.
      await pool.query(
        `ALTER TABLE dawrat ADD COLUMN IF NOT EXISTS weekdays SMALLINT[]
           NOT NULL DEFAULT '{}'`,
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS dawra_students (
          id UUID PRIMARY KEY,
          dawra_id UUID NOT NULL REFERENCES dawrat(id) ON DELETE CASCADE,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          dob TEXT,
          access_code TEXT NOT NULL UNIQUE,
          photo_mime TEXT,
          photo BYTEA,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      // A child in several Dawrat has one dawra_students row per Dawra; rows
      // of the same child share a family_id so the parent sees them all.
      await pool.query(
        `ALTER TABLE dawra_students ADD COLUMN IF NOT EXISTS family_id UUID`,
      );
      await pool.query(
        `UPDATE dawra_students SET family_id = id WHERE family_id IS NULL`,
      );
      await pool.query(
        `CREATE INDEX IF NOT EXISTS dawra_students_family_idx
           ON dawra_students (family_id)`,
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS dawra_reports (
          id UUID PRIMARY KEY,
          student_id UUID NOT NULL REFERENCES dawra_students(id) ON DELETE CASCADE,
          day TEXT NOT NULL,
          absent BOOLEAN NOT NULL DEFAULT FALSE,
          report TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (student_id, day)
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS dawra_photos (
          id UUID PRIMARY KEY,
          dawra_id UUID NOT NULL REFERENCES dawrat(id) ON DELETE CASCADE,
          student_id UUID REFERENCES dawra_students(id) ON DELETE CASCADE,
          day TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          data BYTEA NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS dawra_photos_day_idx
           ON dawra_photos (dawra_id, day)`,
      );
      // Hifz: daily Quran memorization (tasmee3) per Dawra student, recorded
      // mostly through the Hifz Telegram bot by approved teachers.
      await pool.query(`
        CREATE TABLE IF NOT EXISTS hifz_records (
          id UUID PRIMARY KEY,
          student_id UUID NOT NULL REFERENCES dawra_students(id) ON DELETE CASCADE,
          day TEXT NOT NULL,
          text TEXT NOT NULL,
          recorded_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS hifz_records_student_idx
           ON hifz_records (student_id, created_at DESC)`,
      );
      await pool.query(`
        CREATE TABLE IF NOT EXISTS hifz_teachers (
          telegram_id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          username TEXT,
          approved BOOLEAN NOT NULL DEFAULT FALSE,
          pending_student_id UUID
            REFERENCES dawra_students(id) ON DELETE SET NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      // What the teacher's next message is for (hifz text, media, or a
      // general update), as JSON; replaces the older pending_student_id.
      await pool.query(
        `ALTER TABLE hifz_teachers ADD COLUMN IF NOT EXISTS pending JSONB`,
      );
      // A "General update": one note per Dawra per session day, shown to
      // parents of every student not marked absent that day.
      await pool.query(`
        CREATE TABLE IF NOT EXISTS dawra_notes (
          id UUID PRIMARY KEY,
          dawra_id UUID NOT NULL REFERENCES dawrat(id) ON DELETE CASCADE,
          day TEXT NOT NULL,
          text TEXT NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (dawra_id, day)
        );
      `);
      const { rows } = await pool.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM templates`,
      );
      if (rows[0] && Number(rows[0].count) === 0) {
        for (const t of SEED_TEMPLATES) {
          await pool.query(
            `INSERT INTO templates (id, title, body) VALUES ($1, $2, $3)`,
            [randomUUID(), t.title, t.body],
          );
        }
      }
    })().catch((err) => {
      pgReady = null;
      throw err;
    });
  }
  return pgReady;
}

type InquiryRow = {
  id: string;
  created_at: Date;
  parent_first_name: string;
  parent_last_name: string;
  email: string;
  phone: string;
  child_first_name: string;
  child_last_name: string;
  child_dob: string;
  expected_start_date: string;
  wants_tour: boolean;
  notes: string | null;
  source: string;
  waitlisted_at: Date | null;
  enrolled_at: Date | null;
  paid_supply_at: Date | null;
  enrolment_type: string | null;
  monthly_fee_cents: number | null;
  withdrawn_on: string | null;
  program: string | null;
};

function rowToInquiry(r: InquiryRow): Inquiry {
  return {
    id: r.id,
    createdAt: r.created_at.toISOString(),
    parentFirstName: r.parent_first_name,
    parentLastName: r.parent_last_name,
    email: r.email,
    phone: r.phone,
    childFirstName: r.child_first_name,
    childLastName: r.child_last_name,
    childDob: r.child_dob,
    expectedStartDate: r.expected_start_date,
    wantsTour: r.wants_tour,
    notes: r.notes,
    source: r.source as InquirySource,
    waitlistedAt: r.waitlisted_at ? r.waitlisted_at.toISOString() : null,
    enrolledAt: r.enrolled_at ? r.enrolled_at.toISOString() : null,
    paidSupplyAt: r.paid_supply_at ? r.paid_supply_at.toISOString() : null,
    enrolmentType:
      r.enrolment_type === "full_time" || r.enrolment_type === "part_time"
        ? r.enrolment_type
        : null,
    monthlyFeeCents: r.monthly_fee_cents ?? null,
    withdrawnOn: r.withdrawn_on ?? null,
    program: isProgramChoice(r.program) ? r.program : null,
  };
}

type StudentDocumentRow = {
  id: string;
  inquiry_id: string;
  kind: string;
  label: string;
  amount_cents: number | null;
  doc_date: string | null;
  filename: string;
  mime_type: string;
  size_bytes: number;
  created_at: Date;
};

function rowToDocument(r: StudentDocumentRow): StudentDocument {
  return {
    id: r.id,
    inquiryId: r.inquiry_id,
    kind: r.kind as StudentDocumentKind,
    label: r.label,
    amountCents: r.amount_cents ?? null,
    docDate: r.doc_date,
    filename: r.filename,
    mimeType: r.mime_type,
    sizeBytes: r.size_bytes,
    createdAt: r.created_at.toISOString(),
  };
}

type TemplateRow = {
  id: string;
  title: string;
  body: string;
  created_at: Date;
  updated_at: Date;
};

function rowToTemplate(r: TemplateRow): EmailTemplate {
  return {
    id: r.id,
    title: r.title,
    body: r.body,
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
  };
}

type ExpenseRow = {
  id: string;
  name: string;
  category: string;
  monthly_amount_cents: number;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
};

function rowToExpense(r: ExpenseRow): Expense {
  return {
    id: r.id,
    name: r.name,
    category: r.category as ExpenseCategory,
    monthlyAmountCents: r.monthly_amount_cents,
    notes: r.notes,
    createdAt: r.created_at.toISOString(),
    updatedAt: r.updated_at.toISOString(),
  };
}

type CampRow = {
  id: string;
  created_at: Date;
  parent_name: string;
  email: string;
  phone: string | null;
  child_name: string | null;
  plan: string;
  amount_cents: number;
  currency: string;
  stripe_session_id: string;
  stripe_subscription_id: string | null;
};

function rowToCamp(r: CampRow): CampEnrolment {
  return {
    id: r.id,
    createdAt: r.created_at.toISOString(),
    parentName: r.parent_name,
    email: r.email,
    phone: r.phone,
    childName: r.child_name,
    plan: r.plan as CampPlan,
    amountCents: r.amount_cents,
    currency: r.currency,
    stripeSessionId: r.stripe_session_id,
    stripeSubscriptionId: r.stripe_subscription_id,
  };
}

type CampApplicationRow = {
  id: string;
  created_at: Date;
  parent_first_name: string;
  parent_last_name: string;
  email: string;
  phone: string;
  child_first_name: string;
  child_last_name: string;
  child_dob: string;
  child_gender: string;
  source: string;
  notes: string | null;
  status: string;
  reviewed_at: Date | null;
  payment_token: string | null;
  payment_emailed_at: Date | null;
  checkout_session_id: string | null;
  paid_at: Date | null;
};

function rowToCampApplication(r: CampApplicationRow): CampApplication {
  return {
    id: r.id,
    createdAt: r.created_at.toISOString(),
    parentFirstName: r.parent_first_name,
    parentLastName: r.parent_last_name,
    email: r.email,
    phone: r.phone,
    childFirstName: r.child_first_name,
    childLastName: r.child_last_name,
    childDob: r.child_dob,
    childGender: r.child_gender as ChildGender,
    source: r.source as InquirySource,
    notes: r.notes,
    status: r.status as CampApplicationStatus,
    reviewedAt: r.reviewed_at ? r.reviewed_at.toISOString() : null,
    paymentToken: r.payment_token,
    paymentEmailedAt: r.payment_emailed_at
      ? r.payment_emailed_at.toISOString()
      : null,
    checkoutSessionId: r.checkout_session_id,
    paidAt: r.paid_at ? r.paid_at.toISOString() : null,
  };
}

export async function pgQuery<R extends QueryResultRow>(
  sql: string,
  params: unknown[] = [],
) {
  await ensurePg();
  return getPool().query<R>(sql, params);
}

// -------------------- File backend (local dev fallback) --------------------

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");
const TEMPLATES_FILE = path.join(DATA_DIR, "templates.json");

async function ensureInquiriesFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(INQUIRIES_FILE);
  } catch {
    await fs.writeFile(INQUIRIES_FILE, "[]", "utf8");
  }
}

async function ensureTemplatesFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(TEMPLATES_FILE);
  } catch {
    const now = new Date().toISOString();
    const seeded: EmailTemplate[] = SEED_TEMPLATES.map((t) => ({
      ...t,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    }));
    await fs.writeFile(TEMPLATES_FILE, JSON.stringify(seeded, null, 2), "utf8");
  }
}

async function readInquiriesFile(): Promise<Inquiry[]> {
  await ensureInquiriesFile();
  const text = await fs.readFile(INQUIRIES_FILE, "utf8");
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    return (parsed as Partial<Inquiry>[]).map(
      (i) =>
        ({
          ...i,
          enrolmentType: i.enrolmentType ?? null,
          monthlyFeeCents: i.monthlyFeeCents ?? null,
          withdrawnOn: i.withdrawnOn ?? null,
          program: i.program ?? null,
        }) as Inquiry,
    );
  } catch {
    return [];
  }
}

async function writeInquiriesFile(list: Inquiry[]): Promise<void> {
  await ensureInquiriesFile();
  await fs.writeFile(INQUIRIES_FILE, JSON.stringify(list, null, 2), "utf8");
}

async function readTemplatesFile(): Promise<EmailTemplate[]> {
  await ensureTemplatesFile();
  const text = await fs.readFile(TEMPLATES_FILE, "utf8");
  try {
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as EmailTemplate[]) : [];
  } catch {
    return [];
  }
}

async function writeTemplatesFile(list: EmailTemplate[]): Promise<void> {
  await ensureTemplatesFile();
  await fs.writeFile(TEMPLATES_FILE, JSON.stringify(list, null, 2), "utf8");
}

const CAMP_FILE = path.join(DATA_DIR, "camp-enrolments.json");

async function readCampFile(): Promise<CampEnrolment[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const text = await fs.readFile(CAMP_FILE, "utf8");
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as CampEnrolment[]) : [];
  } catch {
    return [];
  }
}

async function writeCampFile(list: CampEnrolment[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CAMP_FILE, JSON.stringify(list, null, 2), "utf8");
}

const EXPENSES_FILE = path.join(DATA_DIR, "expenses.json");

async function readExpensesFile(): Promise<Expense[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const text = await fs.readFile(EXPENSES_FILE, "utf8");
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as Expense[]) : [];
  } catch {
    return [];
  }
}

async function writeExpensesFile(list: Expense[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(EXPENSES_FILE, JSON.stringify(list, null, 2), "utf8");
}

const DOCUMENTS_FILE = path.join(DATA_DIR, "student-documents.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function uploadPath(docId: string): string {
  return path.join(UPLOADS_DIR, docId);
}

async function readDocumentsFile(): Promise<StudentDocument[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const text = await fs.readFile(DOCUMENTS_FILE, "utf8");
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as StudentDocument[]) : [];
  } catch {
    return [];
  }
}

async function writeDocumentsFile(list: StudentDocument[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DOCUMENTS_FILE, JSON.stringify(list, null, 2), "utf8");
}

// -------------------- Public API --------------------

export async function listInquiries(): Promise<Inquiry[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `SELECT * FROM inquiries ORDER BY created_at DESC`,
    );
    return rows.map(rowToInquiry);
  }
  return readInquiriesFile();
}

export async function getInquiry(id: string): Promise<Inquiry | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `SELECT * FROM inquiries WHERE id = $1`,
      [id],
    );
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  return all.find((i) => i.id === id) ?? null;
}

export async function setEnrolmentDetails(
  id: string,
  details: { enrolmentType: EnrolmentType | null; monthlyFeeCents: number | null },
): Promise<Inquiry | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `UPDATE inquiries
         SET enrolment_type = $2, monthly_fee_cents = $3
       WHERE id = $1 RETURNING *`,
      [id, details.enrolmentType, details.monthlyFeeCents],
    );
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    enrolmentType: details.enrolmentType,
    monthlyFeeCents: details.monthlyFeeCents,
  };
  await writeInquiriesFile(all);
  return all[idx];
}

export async function addInquiry(input: NewInquiryInput): Promise<Inquiry> {
  if (USE_PG) {
    const id = randomUUID();
    const { rows } = await pgQuery<InquiryRow>(
      `INSERT INTO inquiries (
         id, parent_first_name, parent_last_name, email, phone,
         child_first_name, child_last_name, child_dob, expected_start_date,
         wants_tour, notes, source, enrolment_type, monthly_fee_cents, program
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       RETURNING *`,
      [
        id,
        input.parentFirstName,
        input.parentLastName,
        input.email,
        input.phone,
        input.childFirstName,
        input.childLastName,
        input.childDob,
        input.expectedStartDate,
        input.wantsTour,
        input.notes,
        input.source,
        input.enrolmentType ?? null,
        input.monthlyFeeCents ?? null,
        input.program ?? null,
      ],
    );
    return rowToInquiry(rows[0]);
  }
  const inquiry: Inquiry = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    waitlistedAt: null,
    enrolledAt: null,
    paidSupplyAt: null,
    enrolmentType: input.enrolmentType ?? null,
    monthlyFeeCents: input.monthlyFeeCents ?? null,
    withdrawnOn: null,
    program: input.program ?? null,
  };
  const all = await readInquiriesFile();
  all.unshift(inquiry);
  await writeInquiriesFile(all);
  return inquiry;
}

export async function setWaitlisted(
  id: string,
  waitlisted: boolean,
): Promise<Inquiry | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `UPDATE inquiries SET waitlisted_at = $2 WHERE id = $1 RETURNING *`,
      [id, waitlisted ? new Date() : null],
    );
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    waitlistedAt: waitlisted ? new Date().toISOString() : null,
  };
  await writeInquiriesFile(all);
  return all[idx];
}

export async function setEnrolled(
  id: string,
  enrolled: boolean,
): Promise<Inquiry | null> {
  if (USE_PG) {
    const sql = enrolled
      ? `UPDATE inquiries
           SET enrolled_at = NOW(),
               waitlisted_at = NULL,
               withdrawn_on = NULL
         WHERE id = $1 RETURNING *`
      : `UPDATE inquiries
           SET enrolled_at = NULL,
               paid_supply_at = NULL,
               withdrawn_on = NULL
         WHERE id = $1 RETURNING *`;
    const { rows } = await pgQuery<InquiryRow>(sql, [id]);
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    enrolledAt: enrolled ? new Date().toISOString() : null,
    waitlistedAt: enrolled ? null : all[idx].waitlistedAt,
    paidSupplyAt: enrolled ? all[idx].paidSupplyAt : null,
    withdrawnOn: null,
  };
  await writeInquiriesFile(all);
  return all[idx];
}

/** Mark a child as withdrawn on a given date (YYYY-MM-DD), or null to reinstate. */
export async function setWithdrawn(
  id: string,
  withdrawnOn: string | null,
): Promise<Inquiry | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `UPDATE inquiries SET withdrawn_on = $2 WHERE id = $1 RETURNING *`,
      [id, withdrawnOn],
    );
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], withdrawnOn };
  await writeInquiriesFile(all);
  return all[idx];
}

export async function setPaidSupply(
  id: string,
  paid: boolean,
): Promise<Inquiry | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<InquiryRow>(
      `UPDATE inquiries SET paid_supply_at = $2 WHERE id = $1 RETURNING *`,
      [id, paid ? new Date() : null],
    );
    return rows[0] ? rowToInquiry(rows[0]) : null;
  }
  const all = await readInquiriesFile();
  const idx = all.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    paidSupplyAt: paid ? new Date().toISOString() : null,
  };
  await writeInquiriesFile(all);
  return all[idx];
}

export async function deleteInquiry(id: string): Promise<boolean> {
  if (USE_PG) {
    const res = await pgQuery(`DELETE FROM inquiries WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await readInquiriesFile();
  const next = all.filter((i) => i.id !== id);
  if (next.length === all.length) return false;
  await writeInquiriesFile(next);
  const docs = await readDocumentsFile();
  const orphaned = docs.filter((d) => d.inquiryId === id);
  if (orphaned.length) {
    await writeDocumentsFile(docs.filter((d) => d.inquiryId !== id));
    await Promise.all(
      orphaned.map((d) => fs.rm(uploadPath(d.id), { force: true })),
    );
  }
  return true;
}

export async function listTemplates(): Promise<EmailTemplate[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<TemplateRow>(
      `SELECT * FROM templates ORDER BY created_at DESC`,
    );
    return rows.map(rowToTemplate);
  }
  return readTemplatesFile();
}

export async function addTemplate(
  input: Pick<EmailTemplate, "title" | "body">,
): Promise<EmailTemplate> {
  if (USE_PG) {
    const { rows } = await pgQuery<TemplateRow>(
      `INSERT INTO templates (id, title, body) VALUES ($1, $2, $3) RETURNING *`,
      [randomUUID(), input.title, input.body],
    );
    return rowToTemplate(rows[0]);
  }
  const now = new Date().toISOString();
  const tpl: EmailTemplate = {
    id: randomUUID(),
    title: input.title,
    body: input.body,
    createdAt: now,
    updatedAt: now,
  };
  const all = await readTemplatesFile();
  all.unshift(tpl);
  await writeTemplatesFile(all);
  return tpl;
}

export async function updateTemplate(
  id: string,
  input: Pick<EmailTemplate, "title" | "body">,
): Promise<EmailTemplate | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<TemplateRow>(
      `UPDATE templates
         SET title = $2, body = $3, updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id, input.title, input.body],
    );
    return rows[0] ? rowToTemplate(rows[0]) : null;
  }
  const all = await readTemplatesFile();
  const idx = all.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  all[idx] = {
    ...all[idx],
    title: input.title,
    body: input.body,
    updatedAt: new Date().toISOString(),
  };
  await writeTemplatesFile(all);
  return all[idx];
}

export async function deleteTemplate(id: string): Promise<boolean> {
  if (USE_PG) {
    const res = await pgQuery(`DELETE FROM templates WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await readTemplatesFile();
  const next = all.filter((t) => t.id !== id);
  if (next.length === all.length) return false;
  await writeTemplatesFile(next);
  return true;
}

// -------------------- Expenses --------------------
// Recurring monthly costs (salaries, rent, utilities…) shown on the admin
// Expenses page and compared against expected tuition income.

export async function listExpenses(): Promise<Expense[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<ExpenseRow>(
      `SELECT * FROM expenses ORDER BY monthly_amount_cents DESC, name`,
    );
    return rows.map(rowToExpense);
  }
  const list = await readExpensesFile();
  return [...list].sort(
    (a, b) =>
      b.monthlyAmountCents - a.monthlyAmountCents ||
      a.name.localeCompare(b.name),
  );
}

export async function addExpense(input: ExpenseInput): Promise<Expense> {
  if (USE_PG) {
    const { rows } = await pgQuery<ExpenseRow>(
      `INSERT INTO expenses (id, name, category, monthly_amount_cents, notes)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        randomUUID(),
        input.name,
        input.category,
        input.monthlyAmountCents,
        input.notes,
      ],
    );
    return rowToExpense(rows[0]);
  }
  const now = new Date().toISOString();
  const expense: Expense = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  const all = await readExpensesFile();
  all.push(expense);
  await writeExpensesFile(all);
  return expense;
}

export async function updateExpense(
  id: string,
  input: ExpenseInput,
): Promise<Expense | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<ExpenseRow>(
      `UPDATE expenses
         SET name = $2, category = $3, monthly_amount_cents = $4, notes = $5,
             updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [id, input.name, input.category, input.monthlyAmountCents, input.notes],
    );
    return rows[0] ? rowToExpense(rows[0]) : null;
  }
  const all = await readExpensesFile();
  const idx = all.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...input, updatedAt: new Date().toISOString() };
  await writeExpensesFile(all);
  return all[idx];
}

export async function deleteExpense(id: string): Promise<boolean> {
  if (USE_PG) {
    const res = await pgQuery(`DELETE FROM expenses WHERE id = $1`, [id]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await readExpensesFile();
  const next = all.filter((e) => e.id !== id);
  if (next.length === all.length) return false;
  await writeExpensesFile(next);
  return true;
}

export async function listCampEnrolments(): Promise<CampEnrolment[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<CampRow>(
      `SELECT * FROM camp_enrolments ORDER BY created_at DESC`,
    );
    return rows.map(rowToCamp);
  }
  const list = await readCampFile();
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function upsertCampEnrolment(
  input: Omit<CampEnrolment, "id" | "createdAt">,
): Promise<CampEnrolment> {
  if (USE_PG) {
    const { rows } = await pgQuery<CampRow>(
      `INSERT INTO camp_enrolments
         (id, parent_name, email, phone, child_name, plan, amount_cents,
          currency, stripe_session_id, stripe_subscription_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (stripe_session_id) DO UPDATE
         SET stripe_subscription_id = EXCLUDED.stripe_subscription_id
       RETURNING *`,
      [
        randomUUID(),
        input.parentName,
        input.email,
        input.phone,
        input.childName,
        input.plan,
        input.amountCents,
        input.currency,
        input.stripeSessionId,
        input.stripeSubscriptionId,
      ],
    );
    return rowToCamp(rows[0]);
  }
  const list = await readCampFile();
  const existing = list.find(
    (e) => e.stripeSessionId === input.stripeSessionId,
  );
  if (existing) return existing;
  const record: CampEnrolment = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  list.push(record);
  await writeCampFile(list);
  return record;
}

// -------------------- Sunday Camp applications --------------------
// Families apply first. Approving one gives it a secret payment link that
// the family gets by email; Stripe checkout only opens from that link.

const CAMP_APPLICATIONS_FILE = path.join(DATA_DIR, "camp-applications.json");
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function readCampApplicationsFile(): Promise<CampApplication[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const parsed = JSON.parse(await fs.readFile(CAMP_APPLICATIONS_FILE, "utf8"));
    return Array.isArray(parsed) ? (parsed as CampApplication[]) : [];
  } catch {
    return [];
  }
}

async function writeCampApplicationsFile(list: CampApplication[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    CAMP_APPLICATIONS_FILE,
    JSON.stringify(list, null, 2),
    "utf8",
  );
}

/** File store: applies `change` to one application when `allowed` says so. */
async function updateCampApplicationFile(
  id: string,
  allowed: (a: CampApplication) => boolean,
  change: (a: CampApplication) => Partial<CampApplication>,
): Promise<CampApplication | null> {
  const all = await readCampApplicationsFile();
  const idx = all.findIndex((a) => a.id === id);
  if (idx === -1 || !allowed(all[idx])) return null;
  all[idx] = { ...all[idx], ...change(all[idx]) };
  await writeCampApplicationsFile(all);
  return all[idx];
}

export async function addCampApplication(
  input: NewCampApplicationInput,
): Promise<CampApplication> {
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `INSERT INTO camp_applications (
         id, parent_first_name, parent_last_name, email, phone,
         child_first_name, child_last_name, child_dob, child_gender,
         source, notes
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        randomUUID(),
        input.parentFirstName,
        input.parentLastName,
        input.email,
        input.phone,
        input.childFirstName,
        input.childLastName,
        input.childDob,
        input.childGender,
        input.source,
        input.notes,
      ],
    );
    return rowToCampApplication(rows[0]);
  }
  const application: CampApplication = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    status: "pending",
    reviewedAt: null,
    paymentToken: null,
    paymentEmailedAt: null,
    checkoutSessionId: null,
    paidAt: null,
  };
  const all = await readCampApplicationsFile();
  all.unshift(application);
  await writeCampApplicationsFile(all);
  return application;
}

export async function listCampApplications(): Promise<CampApplication[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `SELECT * FROM camp_applications ORDER BY created_at DESC`,
    );
    return rows.map(rowToCampApplication);
  }
  const all = await readCampApplicationsFile();
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getCampApplication(
  id: string,
): Promise<CampApplication | null> {
  if (!UUID_RE.test(id)) return null;
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `SELECT * FROM camp_applications WHERE id = $1`,
      [id],
    );
    return rows[0] ? rowToCampApplication(rows[0]) : null;
  }
  const all = await readCampApplicationsFile();
  return all.find((a) => a.id === id) ?? null;
}

export async function getCampApplicationByToken(
  token: string,
): Promise<CampApplication | null> {
  if (!token) return null;
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `SELECT * FROM camp_applications WHERE payment_token = $1`,
      [token],
    );
    return rows[0] ? rowToCampApplication(rows[0]) : null;
  }
  const all = await readCampApplicationsFile();
  return all.find((a) => a.paymentToken === token) ?? null;
}

/**
 * Approves a pending or declined application and gives it a payment-link
 * secret. Returns null when it is missing or already approved or paid, so a
 * second click never emails the family twice.
 */
export async function approveCampApplication(
  id: string,
): Promise<CampApplication | null> {
  if (!UUID_RE.test(id)) return null;
  const token = randomBytes(24).toString("base64url");
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `UPDATE camp_applications
          SET status = 'approved', reviewed_at = NOW(),
              payment_token = COALESCE(payment_token, $2)
        WHERE id = $1 AND status IN ('pending', 'declined')
       RETURNING *`,
      [id, token],
    );
    return rows[0] ? rowToCampApplication(rows[0]) : null;
  }
  return updateCampApplicationFile(
    id,
    (a) => a.status === "pending" || a.status === "declined",
    (a) => ({
      status: "approved",
      reviewedAt: new Date().toISOString(),
      paymentToken: a.paymentToken ?? token,
    }),
  );
}

/** Declines an unpaid application; its payment link stops working. */
export async function declineCampApplication(
  id: string,
): Promise<CampApplication | null> {
  if (!UUID_RE.test(id)) return null;
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `UPDATE camp_applications SET status = 'declined', reviewed_at = NOW()
        WHERE id = $1 AND status IN ('pending', 'approved')
       RETURNING *`,
      [id],
    );
    return rows[0] ? rowToCampApplication(rows[0]) : null;
  }
  return updateCampApplicationFile(
    id,
    (a) => a.status === "pending" || a.status === "approved",
    () => ({ status: "declined", reviewedAt: new Date().toISOString() }),
  );
}

/** Puts a declined application back in the review queue. */
export async function reopenCampApplication(id: string): Promise<void> {
  if (!UUID_RE.test(id)) return;
  if (USE_PG) {
    await pgQuery(
      `UPDATE camp_applications SET status = 'pending', reviewed_at = NULL
        WHERE id = $1 AND status = 'declined'`,
      [id],
    );
    return;
  }
  await updateCampApplicationFile(
    id,
    (a) => a.status === "declined",
    () => ({ status: "pending", reviewedAt: null }),
  );
}

export async function markCampPaymentEmailed(id: string): Promise<void> {
  if (!UUID_RE.test(id)) return;
  if (USE_PG) {
    await pgQuery(
      `UPDATE camp_applications SET payment_emailed_at = NOW() WHERE id = $1`,
      [id],
    );
    return;
  }
  await updateCampApplicationFile(
    id,
    () => true,
    () => ({ paymentEmailedAt: new Date().toISOString() }),
  );
}

export async function setCampCheckoutSession(
  id: string,
  sessionId: string,
): Promise<void> {
  if (!UUID_RE.test(id)) return;
  if (USE_PG) {
    await pgQuery(
      `UPDATE camp_applications SET checkout_session_id = $2 WHERE id = $1`,
      [id, sessionId],
    );
    return;
  }
  await updateCampApplicationFile(
    id,
    () => true,
    () => ({ checkoutSessionId: sessionId }),
  );
}

/** Records Stripe's confirmation; returns the application, or null if unknown. */
export async function markCampApplicationPaid(
  id: string,
  sessionId: string,
): Promise<CampApplication | null> {
  if (!UUID_RE.test(id)) return null;
  if (USE_PG) {
    const { rows } = await pgQuery<CampApplicationRow>(
      `UPDATE camp_applications
          SET status = 'paid', paid_at = COALESCE(paid_at, NOW()),
              checkout_session_id = $2
        WHERE id = $1
       RETURNING *`,
      [id, sessionId],
    );
    return rows[0] ? rowToCampApplication(rows[0]) : null;
  }
  return updateCampApplicationFile(
    id,
    () => true,
    (a) => ({
      status: "paid",
      paidAt: a.paidAt ?? new Date().toISOString(),
      checkoutSessionId: sessionId,
    }),
  );
}

/** Deletes an application unless it is paid: paid ones stay on record. */
export async function deleteCampApplication(id: string): Promise<boolean> {
  if (!UUID_RE.test(id)) return false;
  if (USE_PG) {
    const res = await pgQuery(
      `DELETE FROM camp_applications WHERE id = $1 AND status <> 'paid'`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }
  const all = await readCampApplicationsFile();
  const next = all.filter((a) => a.id !== id || a.status === "paid");
  if (next.length === all.length) return false;
  await writeCampApplicationsFile(next);
  return true;
}

// -------------------- Student documents --------------------
// Signed parent handbooks, invoices and payment receipts uploaded by an
// admin for an enrolled student. File bytes live in Postgres (BYTEA) when
// a database is configured, otherwise under data/uploads/ locally.

const DOCUMENT_COLUMNS = `id, inquiry_id, kind, label, amount_cents, doc_date,
  filename, mime_type, size_bytes, created_at`;

function sortDocuments(list: StudentDocument[]): StudentDocument[] {
  return [...list].sort((a, b) => {
    const ad = a.docDate ?? a.createdAt.slice(0, 10);
    const bd = b.docDate ?? b.createdAt.slice(0, 10);
    if (ad !== bd) return bd.localeCompare(ad);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/** Metadata for every document (no file bytes). */
export async function listAllStudentDocuments(): Promise<StudentDocument[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<StudentDocumentRow>(
      `SELECT ${DOCUMENT_COLUMNS} FROM student_documents ORDER BY created_at DESC`,
    );
    return rows.map(rowToDocument);
  }
  return sortDocuments(await readDocumentsFile());
}

export async function listStudentDocuments(
  inquiryId: string,
): Promise<StudentDocument[]> {
  if (USE_PG) {
    const { rows } = await pgQuery<StudentDocumentRow>(
      `SELECT ${DOCUMENT_COLUMNS} FROM student_documents
        WHERE inquiry_id = $1 ORDER BY created_at DESC`,
      [inquiryId],
    );
    return sortDocuments(rows.map(rowToDocument));
  }
  const all = await readDocumentsFile();
  return sortDocuments(all.filter((d) => d.inquiryId === inquiryId));
}

export async function addStudentDocument(
  input: NewStudentDocumentInput,
  data: Buffer,
): Promise<StudentDocument> {
  const id = randomUUID();
  if (USE_PG) {
    const { rows } = await pgQuery<StudentDocumentRow>(
      `INSERT INTO student_documents
         (id, inquiry_id, kind, label, amount_cents, doc_date,
          filename, mime_type, size_bytes, data)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING ${DOCUMENT_COLUMNS}`,
      [
        id,
        input.inquiryId,
        input.kind,
        input.label,
        input.amountCents,
        input.docDate,
        input.filename,
        input.mimeType,
        input.sizeBytes,
        data,
      ],
    );
    return rowToDocument(rows[0]);
  }
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(uploadPath(id), data);
  const doc: StudentDocument = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
  };
  const all = await readDocumentsFile();
  all.unshift(doc);
  await writeDocumentsFile(all);
  return doc;
}

export async function getStudentDocumentFile(
  id: string,
): Promise<{ doc: StudentDocument; data: Buffer } | null> {
  if (USE_PG) {
    const { rows } = await pgQuery<StudentDocumentRow & { data: Buffer }>(
      `SELECT ${DOCUMENT_COLUMNS}, data FROM student_documents WHERE id = $1`,
      [id],
    );
    if (!rows[0]) return null;
    return { doc: rowToDocument(rows[0]), data: rows[0].data };
  }
  const all = await readDocumentsFile();
  const doc = all.find((d) => d.id === id);
  if (!doc) return null;
  try {
    const data = await fs.readFile(uploadPath(id));
    return { doc, data };
  } catch {
    return null;
  }
}

export async function deleteStudentDocument(id: string): Promise<boolean> {
  if (USE_PG) {
    const res = await pgQuery(`DELETE FROM student_documents WHERE id = $1`, [
      id,
    ]);
    return (res.rowCount ?? 0) > 0;
  }
  const all = await readDocumentsFile();
  const next = all.filter((d) => d.id !== id);
  if (next.length === all.length) return false;
  await writeDocumentsFile(next);
  await fs.rm(uploadPath(id), { force: true });
  return true;
}
