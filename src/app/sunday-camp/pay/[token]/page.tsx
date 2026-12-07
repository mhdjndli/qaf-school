import type { Metadata } from "next";
import Link from "next/link";
import { CAMP_MONTHLY_CENTS, isCampPaymentToken } from "@/lib/camp";
import { getCampApplicationByToken } from "@/lib/store";
import PayButton from "./PayButton";

export const metadata: Metadata = {
  title: "Complete Your Sunday Camp Enrolment",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const price = `$${CAMP_MONTHLY_CENTS / 100}`;

function Contact() {
  return (
    <>
      call us at{" "}
      <a href="tel:+16136002619" className="text-orange-dark font-semibold hover:underline">
        +1 613 600 2619
      </a>{" "}
      or email{" "}
      <a href="mailto:admin@qafschool.ca" className="text-orange-dark font-semibold hover:underline">
        admin@qafschool.ca
      </a>
    </>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-gradient-to-br from-cream via-[#FFF3E6] to-[#FDEBD0] py-20 md:py-28 flex-1">
      <div className="max-w-xl mx-auto px-6">{children}</div>
    </section>
  );
}

export default async function CampPayPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await params;
  const { canceled } = await searchParams;
  const app = isCampPaymentToken(token)
    ? await getCampApplicationByToken(token)
    : null;

  if (app?.status === "paid") {
    return (
      <Shell>
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-green/10 text-green text-4xl flex items-center justify-center mx-auto mb-6">
            &#10003;
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-text">
            {app.childFirstName}&rsquo;s spot is reserved
          </h1>
          <p className="text-text-light text-lg mb-8 leading-relaxed">
            Your payment went through. We&rsquo;ll email you before the first
            Sunday with drop-off details and what to bring. Questions? <Contact />.
          </p>
          <Link
            href="/"
            className="inline-block bg-orange text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange-dark transition-all"
          >
            Back to qafschool.com
          </Link>
        </div>
      </Shell>
    );
  }

  if (!app || app.status !== "approved") {
    return (
      <Shell>
        <div className="text-center">
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-text">
            This payment link isn&rsquo;t active
          </h1>
          <p className="text-text-light text-lg mb-8 leading-relaxed">
            It may have been replaced, or the application was closed. Please{" "}
            <Contact /> and we&rsquo;ll sort it out.
          </p>
          <Link
            href="/sunday-camp"
            className="inline-block bg-orange text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange-dark transition-all"
          >
            About Sunday Camp
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="bg-white rounded-2xl p-8 md:p-10 shadow-lg border-2 border-orange">
        <p className="text-green font-semibold text-sm uppercase tracking-wider mb-3">
          Application approved
        </p>
        <h1 className="font-heading text-3xl font-bold mb-3 text-text">
          Complete {app.childFirstName}&rsquo;s enrolment
        </h1>
        <p className="text-text-light mb-6 leading-relaxed">
          Assalamu alaikum {app.parentFirstName}! {app.childFirstName} has been
          approved for QAF Sunday Camp. Set up the monthly tuition to confirm
          the spot.
        </p>

        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[0.95rem] mb-8">
          <dt className="text-text-light">Child</dt>
          <dd className="font-semibold text-text">
            {app.childFirstName} {app.childLastName}
          </dd>
          <dt className="text-text-light">When</dt>
          <dd className="font-semibold text-text">Sundays, 11 AM – 3 PM</dd>
          <dt className="text-text-light">Where</dt>
          <dd className="font-semibold text-text">900 Dynes Rd, Ottawa</dd>
          <dt className="text-text-light">Tuition</dt>
          <dd className="font-semibold text-text">{price} a month, month to month</dd>
        </dl>

        {canceled ? (
          <p className="bg-orange/10 border border-orange/40 rounded-lg px-4 py-3 text-sm text-text mb-4">
            Checkout was cancelled and nothing was charged. You can try again
            whenever you&rsquo;re ready.
          </p>
        ) : null}

        <PayButton token={token} label={`Pay ${price} and confirm the spot`} />

        <p className="text-text-light text-sm mt-4 leading-relaxed">
          Secure checkout by Stripe. The first {price} is charged today, then
          the same amount on that date each month, with no long-term
          commitment. Questions? <Contact />.
        </p>
      </div>
    </Shell>
  );
}
