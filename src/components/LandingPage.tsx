import Link from "next/link";
import Image from "next/image";

// Shared layout for the local search landing pages
// (/islamic-kindergarten-ottawa, /islamic-preschool-ottawa, /arabic-kindergarten-ottawa).
// Every page gets the same facts, photos, map, FAQ (with FAQPage schema) and CTA,
// so the numbers stay in one place.

const SITE_URL = "https://qafschool.com";

export const QAF_FACTS = [
  { label: "Ages", value: "4–5 (JK & SK)" },
  { label: "Hours", value: "9:00 AM – 4:00 PM, Mon–Fri" },
  { label: "Tuition", value: "$690/month" },
  { label: "Location", value: "900 Dynes Rd, Ottawa" },
];

export interface LandingFAQ {
  q: string;
  a: string;
}

export interface LandingSection {
  heading: string;
  body: React.ReactNode;
}

export interface LandingLink {
  href: string;
  title: string;
  text: string;
}

export function LP({ children }: { children: React.ReactNode }) {
  return <p className="text-text-light leading-relaxed">{children}</p>;
}

export function LLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-orange-dark font-medium hover:underline">
      {children}
    </Link>
  );
}

export function LList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li
          key={i}
          className="pl-6 relative text-text-light leading-relaxed before:content-['\2713'] before:absolute before:left-0 before:text-green before:font-bold"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function LTable({ head, rows }: { head: [string, string]; rows: [string, string][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-card-line">
      <table className="w-full bg-white">
        <thead className="bg-orange text-white">
          <tr>
            <th className="py-3.5 px-5 text-left font-semibold text-sm">{head[0]}</th>
            <th className="py-3.5 px-5 text-left font-semibold text-sm">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b], i) => (
            <tr key={i} className="border-b border-card-line last:border-0">
              <td className="py-3 px-5 font-semibold text-orange-dark whitespace-nowrap text-sm align-top">{a}</td>
              <td className="py-3 px-5 text-text-light text-sm">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LandingPage({
  path,
  breadcrumb,
  eyebrow,
  title,
  intro,
  photos,
  sections,
  faqs,
  related,
  ctaHeading,
  ctaText,
  facts = QAF_FACTS,
  programParam,
}: {
  path: string;
  breadcrumb: string;
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  photos: { src: string; alt: string }[];
  sections: LandingSection[];
  faqs: LandingFAQ[];
  related: LandingLink[];
  ctaHeading: string;
  ctaText: string;
  facts?: { label: string; value: string }[];
  /** Preselects this program on the inquiry form. */
  programParam?: "preschool" | "jk" | "sk";
}) {
  const inquiryHref = programParam ? `/inquiry?program=${programParam}` : "/inquiry";
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: breadcrumb, item: `${SITE_URL}${path}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO */}
      <section className="bg-gradient-to-br from-cream via-[#FFF3E6] to-[#FDEBD0] py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <nav aria-label="Breadcrumb" className="text-sm text-text-light mb-6">
            <Link href="/" className="hover:text-orange-dark">Home</Link>
            <span className="mx-2 text-orange">/</span>
            <span className="text-text">{breadcrumb}</span>
          </nav>
          <p className="text-sm md:text-base font-semibold uppercase tracking-[0.16em] text-orange-dark mb-4">
            {eyebrow}
          </p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-5 text-text leading-tight">
            {title}
          </h1>
          <div className="text-text-light text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            {intro}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <Link
              href={inquiryHref}
              className="bg-orange text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-orange-dark transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              Book a Tour &rarr;
            </Link>
            <Link
              href="/admissions"
              className="border-2 border-orange text-orange-dark px-8 py-4 rounded-lg font-semibold text-lg hover:bg-orange hover:text-white transition-all hover:-translate-y-0.5"
            >
              Tuition &amp; Admissions
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {facts.map((f) => (
              <div key={f.label} className="bg-warm-white rounded-lg p-4 border border-card-line">
                <p className="text-xs text-text-light uppercase tracking-wide mb-1">{f.label}</p>
                <p className="font-bold text-orange-dark text-sm">{f.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PHOTOS */}
      <section className="py-4 bg-warm-white">
        <div className="grid grid-cols-3 gap-3 max-w-5xl mx-auto px-6">
          {photos.map((img) => (
            <div key={img.src} className="relative aspect-[4/3] rounded-lg overflow-hidden">
              <Image src={img.src} alt={img.alt} fill className="object-cover" sizes="(max-width: 768px) 33vw, 330px" />
            </div>
          ))}
        </div>
      </section>

      {/* BODY */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-6 space-y-12">
          {sections.map((s) => (
            <div key={s.heading} className="space-y-4">
              <h2 className="font-heading text-2xl md:text-3xl font-bold text-text">{s.heading}</h2>
              {s.body}
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-cream">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-8 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group bg-warm-white rounded-lg border border-card-line overflow-hidden">
                <summary className="cursor-pointer list-none px-6 py-4 flex justify-between items-center gap-4 hover:bg-orange/[0.03] transition-colors [&::-webkit-details-marker]:hidden">
                  <h3 className="font-semibold text-text text-[0.95rem]">{f.q}</h3>
                  <span className="text-orange transition-transform flex-shrink-0 group-open:rotate-180">&#9660;</span>
                </summary>
                <div className="px-6 pb-5 text-text-light text-[0.93rem] leading-relaxed">{f.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-8 text-center">Keep Reading</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                className="bg-warm-white rounded-lg p-6 border border-card-line transition-colors hover:border-orange group"
              >
                <h3 className="font-heading text-lg font-bold mb-2 group-hover:text-orange-dark">{r.title}</h3>
                <p className="text-text-light text-[0.93rem] leading-relaxed">{r.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MAP */}
      <section className="py-16 bg-cream">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-center mb-3">Visit QAF</h2>
          <p className="text-text-light text-center mb-8">
            900 Dynes Rd, Ottawa, ON K2C 3L6 &middot; just off Prince of Wales Drive
          </p>
          <div className="rounded-lg overflow-hidden border border-card-line">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2802.264!2d-75.7043661!3d45.3694474!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4cce07e4d6c4381f%3A0xbe973bba6dfa410b!2sQAF%20Islamic%20School!5e0!3m2!1sen!2sca!4v1757116800000"
              width="100%"
              height="360"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="QAF Islamic School on Google Maps"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-orange to-red py-16 text-center text-white">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="font-heading text-3xl font-bold mb-4 text-white">{ctaHeading}</h2>
          <p className="text-white/90 text-lg mb-8">{ctaText}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={inquiryHref}
              className="inline-block bg-white text-orange-dark px-8 py-4 rounded-lg font-bold text-lg hover:bg-cream transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              Book a Tour &rarr;
            </Link>
            <a
              href="tel:+16135818685"
              className="inline-block border-2 border-white text-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-white/10 transition-all"
            >
              613-581-8685
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
