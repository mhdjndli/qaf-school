// Sunday Camp rules and prices. Safe to import from client components: the
// application form, the API, the admin and the emails all share them.

export const CAMP_MIN_AGE = 8;
export const CAMP_MAX_AGE = 15;
export const CAMP_MONTHLY_CENTS = 19000;

export type ChildGender = "boy" | "girl";

export function isChildGender(v: unknown): v is ChildGender {
  return v === "boy" || v === "girl";
}

/** Today's date in Ottawa as YYYY-MM-DD. */
export function todayInOttawa(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
}

/** Whole years from a YYYY-MM-DD birth date to `today`; null if invalid or in the future. */
export function ageInYears(dob: string, today: string = todayInOttawa()): number | null {
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(today);
  if (!b || !t) return null;
  const [by, bm, bd] = b.slice(1).map(Number);
  const [ty, tm, td] = t.slice(1).map(Number);
  if (bm < 1 || bm > 12 || bd < 1 || bd > 31) return null;
  let age = ty - by;
  if (tm < bm || (tm === bm && td < bd)) age -= 1;
  return age >= 0 ? age : null;
}

export type CampFit = {
  age: number | null;
  girl: boolean;
  tooYoung: boolean;
  tooOld: boolean;
  /** True when nothing on the application falls outside the camp's rules. */
  fits: boolean;
};

/** How a child matches Sunday Camp's rules: boys aged 8 to 15. */
export function campFit(dob: string, gender: ChildGender | "", today?: string): CampFit {
  const age = ageInYears(dob, today);
  const girl = gender === "girl";
  const tooYoung = age !== null && age < CAMP_MIN_AGE;
  const tooOld = age !== null && age > CAMP_MAX_AGE;
  return { age, girl, tooYoung, tooOld, fits: !girl && !tooYoung && !tooOld };
}

/** Short reasons for the admin, e.g. ["Girl", "Age 7"]; empty when the child fits. */
export function campFitProblems(fit: CampFit): string[] {
  const problems: string[] = [];
  if (fit.girl) problems.push("Girl");
  if (fit.tooYoung || fit.tooOld) problems.push(`Age ${fit.age}`);
  return problems;
}

/** Path of the payment page an approved family gets by email. */
export function campPaymentPath(token: string): string {
  return `/sunday-camp/pay/${token}`;
}

/** Payment-link secrets are 32 URL-safe characters. */
export function isCampPaymentToken(v: unknown): v is string {
  return typeof v === "string" && /^[A-Za-z0-9_-]{32}$/.test(v);
}
