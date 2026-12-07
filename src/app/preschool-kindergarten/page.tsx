import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

const RF = "https://rootedfaith.ca";

export const metadata: Metadata = {
  title: "Islamic Preschool & Kindergarten · Our Partner Rooted Faith",
  description:
    "Looking for an Islamic preschool, daycare or kindergarten in Ottawa? QAF's partner, Rooted Faith Islamic Academy, runs a full-day preschool (ages 2.5–4) and JK/SK (ages 4–5) at 900 Dynes Rd.",
  alternates: { canonical: "/preschool-kindergarten" },
};

const programs = [
  {
    title: "Islamic Preschool",
    ages: "Ages 2.5–4",
    text: "A full day of duas, Arabic words and songs, Islamic manners and learning through play.",
    href: `${RF}/islamic-preschool-ottawa`,
  },
  {
    title: "Junior & Senior Kindergarten",
    ages: "Ages 4–5",
    text: "Ontario-aligned JK and SK in a Montessori-inspired classroom, with daily Arabic, Quran and Islamic Studies.",
    href: `${RF}/islamic-kindergarten-ottawa`,
  },
];

export default function PreschoolKindergarten() {
  return (
    <>
      <section className="bg-gradient-to-br from-cream via-[#FFF3E6] to-[#FDEBD0] py-16 md:py-20 text-center">
        <div className="max-w-4xl mx-auto px-6">
          <p className="text-sm md:text-base font-semibold uppercase tracking-[0.16em] text-orange-dark mb-4">
            Ages 2.5 to 5 &middot; 900 Dynes Rd
          </p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-5 text-text leading-tight">
            Islamic Preschool &amp; Kindergarten
          </h1>
          <p className="text-text-light text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            QAF&rsquo;s programs start at age 8. For younger children, our
            partner, Rooted Faith Islamic Academy, runs a full-day Islamic
            preschool and kindergarten in the same building.
          </p>
          <a
            href={RF}
            className="inline-block bg-orange text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-orange-dark transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            Visit rootedfaith.ca &rarr;
          </a>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          {programs.map((p) => (
            <a
              key={p.title}
              href={p.href}
              className="bg-warm-white rounded-lg p-8 border border-card-line transition-colors hover:border-orange group"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-green mb-2">{p.ages}</p>
              <h2 className="font-heading text-2xl font-bold mb-3 group-hover:text-orange-dark">{p.title}</h2>
              <p className="text-text-light leading-relaxed mb-4">{p.text}</p>
              <span className="text-orange-dark font-semibold">On rootedfaith.ca &rarr;</span>
            </a>
          ))}
        </div>
        <div className="max-w-5xl mx-auto px-6 mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
          {[
            ["Hours", "9:00 AM – 4:00 PM, Mon–Fri"],
            ["Tuition", "$690/month"],
            ["Location", "900 Dynes Rd, Ottawa"],
            ["Book a tour", "rootedfaith.ca/inquiry"],
          ].map(([label, value]) => (
            <div key={label} className="bg-cream rounded-lg p-4 border border-card-line">
              <p className="text-xs text-text-light uppercase tracking-wide mb-1">{label}</p>
              <p className="font-bold text-orange-dark text-sm">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16 bg-cream">
        <div className="max-w-5xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center">
          <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
            <Image
              src="/gallery/IMG_1809.jpg"
              alt="Young children learning with a hands-on activity"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
          <div className="space-y-4">
            <h2 className="font-heading text-2xl md:text-3xl font-bold">One building, two schools</h2>
            <p className="text-text-light leading-relaxed">
              Rooted Faith Islamic Academy teaches ages 2.5 to 5. QAF Islamic
              Academy runs{" "}
              <Link href="/sunday-camp" className="text-orange-dark font-medium hover:underline">Sunday Camp</Link>{" "}
              (boys ages 8&ndash;15) and the{" "}
              <Link href="/tuesday" className="text-orange-dark font-medium hover:underline">Tuesday program</Link>{" "}
              (ages 9&ndash;13). Families with children in both age groups can
              do everything at one address.
            </p>
            <p className="text-text-light leading-relaxed">
              Questions about preschool or kindergarten, tuition or tours go to
              Rooted Faith at{" "}
              <a href={`${RF}/inquiry`} className="text-orange-dark font-medium hover:underline">rootedfaith.ca/inquiry</a>{" "}
              or{" "}
              <a href="mailto:rootedfaithia@hotmail.com" className="text-orange-dark font-medium hover:underline">rootedfaithia@hotmail.com</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
