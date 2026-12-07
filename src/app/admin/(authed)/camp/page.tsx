import {
  listCampApplications,
  listCampEnrolments,
  type CampApplication,
} from "@/lib/store";
import { campFit, campFitProblems, campPaymentPath } from "@/lib/camp";
import { plainDate } from "@/lib/format";
import { siteUrl } from "@/lib/notify";
import ConfirmButton from "../dawrat/[id]/ConfirmButton";
import CopyButton from "../dawrat/[id]/CopyButton";
import {
  approveCampApplicationAction,
  declineCampApplicationAction,
  deleteCampApplicationAction,
  reopenCampApplicationAction,
  resendCampPaymentLinkAction,
} from "./actions";

export const dynamic = "force-dynamic";

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function money(cents: number, currency: string): string {
  return `$${(cents / 100).toLocaleString()} ${currency}`;
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left font-semibold px-4 py-3 whitespace-nowrap">
      {children}
    </th>
  );
}

const STATUS_ORDER: Record<CampApplication["status"], number> = {
  pending: 0,
  approved: 1,
  declined: 2,
  paid: 3,
};

const actionBtn = "text-sm font-semibold px-3 py-1.5 rounded-md transition-colors";

function StatusBadge({ app }: { app: CampApplication }) {
  const [cls, label] =
    app.status === "pending"
      ? ["bg-orange/10 text-orange-dark", "To review"]
      : app.status === "approved"
        ? app.paymentEmailedAt
          ? ["bg-green/10 text-green", `Link emailed ${shortDate(app.paymentEmailedAt)}`]
          : ["bg-red/10 text-red", "Approved · email not sent"]
        : app.status === "declined"
          ? ["bg-border text-text-light", "Declined"]
          : ["bg-green/10 text-green", "Paid"];
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

function ApplicationActions({ app }: { app: CampApplication }) {
  const child = `${app.childFirstName} ${app.childLastName}`;
  const fields = { id: app.id };

  if (app.status === "pending") {
    return (
      <>
        <ConfirmButton
          action={approveCampApplicationAction}
          fields={fields}
          message={`Approve ${child} and email the $190 payment link to ${app.email}?`}
          className={`${actionBtn} bg-green text-white hover:brightness-95`}
        >
          Approve &amp; email link
        </ConfirmButton>
        <ConfirmButton
          action={declineCampApplicationAction}
          fields={fields}
          message={`Decline ${child}? The family is not emailed, so let them know yourself.`}
          className="text-sm text-red hover:underline"
        >
          Decline
        </ConfirmButton>
        <ConfirmButton
          action={deleteCampApplicationAction}
          fields={fields}
          message={`Delete the application for ${child} for good? Use this for tests and duplicates.`}
          className="text-sm text-text-light hover:text-red hover:underline"
        >
          Delete
        </ConfirmButton>
      </>
    );
  }

  if (app.status === "approved" && app.paymentToken) {
    return (
      <>
        <ConfirmButton
          action={resendCampPaymentLinkAction}
          fields={fields}
          message={`Email the payment link to ${app.email} again?`}
          className={`${actionBtn} border border-orange text-orange-dark hover:bg-orange hover:text-white`}
        >
          Email link again
        </ConfirmButton>
        <CopyButton
          text={`${siteUrl()}${campPaymentPath(app.paymentToken)}`}
          label="Copy link"
        />
        <ConfirmButton
          action={declineCampApplicationAction}
          fields={fields}
          message={`Decline ${child}? Their payment link stops working. The family is not emailed.`}
          className="text-sm text-red hover:underline"
        >
          Decline
        </ConfirmButton>
      </>
    );
  }

  if (app.status === "declined") {
    return (
      <>
        <form action={reopenCampApplicationAction}>
          <input type="hidden" name="id" value={app.id} />
          <button type="submit" className="text-sm text-orange-dark hover:underline font-medium">
            Back to review
          </button>
        </form>
        <ConfirmButton
          action={deleteCampApplicationAction}
          fields={fields}
          message={`Delete the application for ${child} for good?`}
          className="text-sm text-red hover:underline"
        >
          Delete
        </ConfirmButton>
      </>
    );
  }

  return null;
}

export default async function AdminCampPage() {
  const [applications, enrolments] = await Promise.all([
    listCampApplications(),
    listCampEnrolments(),
  ]);
  const open = applications
    .filter((a) => a.status !== "paid")
    .sort(
      (a, b) =>
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
        b.createdAt.localeCompare(a.createdAt),
    );
  const toReview = open.filter((a) => a.status === "pending").length;
  const awaitingPayment = open.filter((a) => a.status === "approved").length;
  const monthly = enrolments.filter((e) => e.plan === "monthly").length;
  const annual = enrolments.filter((e) => e.plan === "annual").length;

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-text">
          Sunday Camp
        </h1>
        <p className="text-text-light text-sm mt-1">
          {toReview} to review · {awaitingPayment} waiting for payment ·{" "}
          {enrolments.length} paid
        </p>
      </header>

      <section className="mb-12">
        <h2 className="font-heading text-xl font-bold text-text mb-1">
          Applications
        </h2>
        <p className="text-text-light text-sm mb-4">
          Families apply on the Sunday Camp page. Approving one emails the
          family a secure link to pay $190/month on Stripe; they show up under
          Paid enrolments once they pay. Sunday Camp is for boys aged 8–15.
        </p>

        {open.length === 0 ? (
          <div className="bg-white border border-border rounded-xl p-10 text-center text-text-light">
            No applications waiting. New ones from the{" "}
            <a
              href="/sunday-camp#apply"
              className="text-orange-dark font-medium hover:underline"
            >
              Sunday Camp page
            </a>{" "}
            show up here, and a copy is emailed to the school.
          </div>
        ) : (
          <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-cream border-b border-border text-text-light">
                  <tr>
                    <Th>Applied</Th>
                    <Th>Parent</Th>
                    <Th>Child</Th>
                    <Th>Notes</Th>
                    <Th>Status</Th>
                    <Th>Actions</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {open.map((app) => {
                    const fit = campFit(app.childDob, app.childGender);
                    const problems = campFitProblems(fit);
                    return (
                      <tr key={app.id} className="align-top hover:bg-cream/40">
                        <td className="px-4 py-3 whitespace-nowrap text-text-light">
                          {shortDate(app.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-text whitespace-nowrap">
                            {app.parentFirstName} {app.parentLastName}
                          </div>
                          <div className="text-text-light text-xs">
                            <a href={`mailto:${app.email}`} className="hover:text-orange-dark">
                              {app.email}
                            </a>
                          </div>
                          <div className="text-text-light text-xs">
                            <a href={`tel:${app.phone}`} className="hover:text-orange-dark">
                              {app.phone}
                            </a>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-text whitespace-nowrap">
                            {app.childFirstName} {app.childLastName}
                          </div>
                          <div className="text-text-light text-xs whitespace-nowrap">
                            {app.childGender === "girl" ? "Girl" : "Boy"} ·{" "}
                            {fit.age === null ? "age unknown" : `age ${fit.age}`} ·
                            born {plainDate(app.childDob)}
                          </div>
                          {problems.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {problems.map((p) => (
                                <span
                                  key={p}
                                  className="text-xs font-semibold bg-red/10 text-red px-2 py-0.5 rounded-full"
                                >
                                  {p}: outside camp rules
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-text-light text-xs max-w-xs">
                          <div>Heard via {app.source}</div>
                          {app.notes && (
                            <div className="mt-1 whitespace-pre-line text-text">
                              {app.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge app={app} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 flex-wrap">
                            <ApplicationActions app={app} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-text mb-1">
          Paid enrolments
        </h2>
        <p className="text-text-light text-sm mb-4">
          {enrolments.length} paid enrolment{enrolments.length === 1 ? "" : "s"}
          {enrolments.length > 0 && ` · ${monthly} monthly · ${annual} full year`}
          . Recorded automatically when Stripe confirms the payment.
        </p>

        {enrolments.length === 0 ? (
          <div className="bg-white border border-border rounded-xl p-10 text-center text-text-light">
            No camp payments yet. Approved families appear here once they pay
            through their payment link.
          </div>
        ) : (
          <div className="bg-white border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-cream border-b border-border text-text-light">
                  <tr>
                    <Th>Paid</Th>
                    <Th>Parent</Th>
                    <Th>Child</Th>
                    <Th>Plan</Th>
                    <Th>Amount</Th>
                    <Th>Email</Th>
                    <Th>Phone</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {enrolments.map((e) => (
                    <tr key={e.id} className="hover:bg-cream/40">
                      <td className="px-4 py-3 whitespace-nowrap text-text-light">
                        {shortDate(e.createdAt)}
                      </td>
                      <td className="px-4 py-3 font-medium text-text whitespace-nowrap">
                        {e.parentName}
                      </td>
                      <td className="px-4 py-3 text-text-light">
                        {e.childName ?? "—"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${
                            e.plan === "annual"
                              ? "bg-green/10 text-green"
                              : "bg-orange/10 text-orange-dark"
                          }`}
                        >
                          {e.plan === "annual" ? "Full year" : "Monthly"}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-semibold text-text">
                        {money(e.amountCents, e.currency)}
                      </td>
                      <td className="px-4 py-3 text-text-light">
                        <a
                          href={`mailto:${e.email}`}
                          className="hover:text-orange-dark hover:underline"
                        >
                          {e.email}
                        </a>
                      </td>
                      <td className="px-4 py-3 text-text-light whitespace-nowrap">
                        {e.phone ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
