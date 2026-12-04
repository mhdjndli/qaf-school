import type { Metadata } from "next";
import LandingPage, { LP, LLink, LList, LTable } from "@/components/LandingPage";

const PATH = "/islamic-kindergarten-ottawa";

export const metadata: Metadata = {
  title: "Islamic Kindergarten in Ottawa · Full-Day JK & SK",
  description:
    "QAF is a full-day Islamic kindergarten in Ottawa for ages 4–5: JK and SK with daily Arabic, Quran and Islamic values, aligned with Ontario's curriculum. 9 AM–4 PM at 900 Dynes Rd.",
  keywords: [
    "Islamic kindergarten Ottawa",
    "Muslim kindergarten Ottawa",
    "Islamic JK SK Ottawa",
    "Islamic school Ottawa kindergarten",
    "Islamic Montessori kindergarten Ottawa",
    "private Islamic kindergarten Ottawa",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    title: "Islamic Kindergarten in Ottawa · JK & SK · QAF School",
    description:
      "Full-day Islamic JK and SK for ages 4–5 in Ottawa, with daily Arabic, Quran and Islamic values.",
    url: PATH,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "QAF School classroom in Ottawa" }],
  },
};

const faqs = [
  {
    q: "Is there an Islamic kindergarten in Ottawa?",
    a: "Yes. QAF School at 900 Dynes Rd, just off Prince of Wales Drive, is a full-day Islamic kindergarten for ages 4 and 5. Children attend Junior and Senior Kindergarten from 9:00 AM to 4:00 PM, Monday to Friday, with daily Arabic, Quran and Islamic Studies alongside an Ontario-aligned program.",
  },
  {
    q: "What age can my child start JK?",
    a: "In Ontario, children start Junior Kindergarten in September of the year they turn 4, as long as they turn 4 by December 31. SK follows the next year. For younger children aged 2.5 to 4, QAF also runs a full-day Islamic preschool.",
  },
  {
    q: "How much does QAF's Islamic kindergarten cost?",
    a: "Tuition is $690 a month for 10 months (September to June) plus a $190 annual resource fee, or $7,090 a year, with a sibling discount.",
  },
  {
    q: "What are the school hours?",
    a: "Drop-off is from 8:45 to 9:00 AM, the school day runs from 9:00 AM to 4:00 PM, Monday to Friday, and pick-up is from 4:00 to 4:15 PM.",
  },
  {
    q: "Do we need to speak Arabic at home?",
    a: "No. Many QAF families don't speak Arabic at home. Arabic is spoken daily in the classroom, and children pick it up naturally through routines, songs and stories.",
  },
  {
    q: "Is QAF a Montessori school?",
    a: "QAF is Montessori-inspired, not a certified Montessori school. We use the prepared environment, hands-on materials and long morning work cycle, combined with Ontario's Kindergarten Program, Arabic and Islamic Studies.",
  },
  {
    q: "Will my child be ready for Grade 1?",
    a: "Yes. Our program follows Ontario's Kindergarten Program, so children are prepared for Grade 1 in any Ontario school, public, Catholic, private or Islamic.",
  },
  {
    q: "Can my child join in the middle of the year?",
    a: "Yes, when a space is available. Submit an inquiry and we'll let you know about current availability and book a visit.",
  },
];

export default function IslamicKindergartenOttawa() {
  return (
    <LandingPage
      path={PATH}
      breadcrumb="Islamic Kindergarten"
      eyebrow="Full-day JK & SK · Ages 4–5 · 900 Dynes Rd"
      title="Islamic Kindergarten in Ottawa"
      intro={
        <p>
          QAF is a full-day Islamic kindergarten where your 4- or 5-year-old
          learns to read, count, pray and speak Arabic, in a calm,
          Montessori-inspired classroom with Islam at the centre of the day.
        </p>
      }
      programParam="jk"
      photos={[
        { src: "/gallery/IMG_1809.jpg", alt: "Children learning with a hands-on activity" },
        { src: "/gallery/IMG_1805.jpg", alt: "Group table activity at QAF" },
        { src: "/gallery/IMG_1807.jpg", alt: "Children reading together" },
      ]}
      sections={[
        {
          heading: "What makes QAF an Islamic kindergarten",
          body: (
            <>
              <LP>
                Islam at QAF isn&rsquo;t one lesson a week. It runs through
                the whole school day:
              </LP>
              <LList
                items={[
                  "Morning duas and dhikr, and bismillah before every meal",
                  "Memorizing short surahs from Juz Amma, with their meanings",
                  "Stories of the Prophets, told with warmth and wonder",
                  "Adab in how children speak, share, eat and greet one another",
                  "Ramadan, Eid and Islamic milestones celebrated together",
                  "A halal, nut-free environment with Muslim educators",
                ]}
              />
            </>
          ),
        },
        {
          heading: "A real kindergarten, aligned with Ontario",
          body: (
            <LP>
              Faith comes with a full academic program. QAF follows
              Ontario&rsquo;s Kindergarten Program: early literacy and
              numeracy, self-regulation, belonging and problem solving,
              taught through hands-on, Montessori-inspired materials during a
              long morning work cycle. Children finish SK reading simple
              sentences, writing numbers and words, and ready for Grade 1 in
              any Ontario school. See the full{" "}
              <LLink href="/program">JK and SK curriculum and learning outcomes</LLink>.
            </LP>
          ),
        },
        {
          heading: "Arabic every day",
          body: (
            <LP>
              Arabic is spoken in the classroom daily, in greetings, songs,
              stories and routines, and children learn to recognize and write
              the Arabic letters. Families who don&rsquo;t speak Arabic are
              warmly welcome. Read more about our{" "}
              <LLink href="/arabic-kindergarten-ottawa">Arabic immersion kindergarten</LLink>.
            </LP>
          ),
        },
        {
          heading: "The day at a glance",
          body: (
            <LTable
              head={["Time", "What happens"]}
              rows={[
                ["8:45 – 9:00", "Drop-off and Arabic greetings"],
                ["9:00 – 9:20", "Morning circle: duas, a short surah, the day's theme"],
                ["9:20 – 11:00", "Work cycle: Montessori-inspired literacy and numeracy"],
                ["11:00 – 11:30", "Outdoor play"],
                ["11:30 – 12:15", "Lunch with bismillah and adab"],
                ["12:15 – 1:30", "Quiet time: rest, books and quiet work"],
                ["1:30 – 2:15", "Arabic or Islamic Studies"],
                ["2:15 – 3:45", "Art, science, outdoor play and small-group enrichment"],
                ["3:45 – 4:15", "Closing circle, dua and pick-up"],
              ]}
            />
          ),
        },
        {
          heading: "Tuition",
          body: (
            <LP>
              Tuition is <strong className="text-text">$690 a month</strong>{" "}
              for 10 months plus a $190 annual resource fee, or $7,090 a year,
              with a sibling discount. Part of private kindergarten tuition may
              count as a child care expense at tax time; see our{" "}
              <LLink href="/blog/kindergarten-tax-deductions-ontario">kindergarten tax guide</LLink>.
              The steps to enrol are on our{" "}
              <LLink href="/admissions">admissions page</LLink>.
            </LP>
          ),
        },
        {
          heading: "Where we are, and who we serve",
          body: (
            <>
              <LP>
                QAF is at 900 Dynes Rd, just off Prince of Wales Drive in
                Nepean. Families come from across Ottawa; our neighbourhood
                guides cover commutes and local options for{" "}
                <LLink href="/blog/islamic-school-nepean">Nepean</LLink>,{" "}
                <LLink href="/blog/islamic-school-barrhaven">Barrhaven</LLink> and{" "}
                <LLink href="/blog/islamic-school-riverside-south">Riverside South</LLink>.
              </LP>
              <LP>
                QAF focuses on the early years: a{" "}
                <LLink href="/islamic-preschool-ottawa">preschool for ages 2.5 to 4</LLink>{" "}
                and JK and SK for ages 4 and 5. If you want one school from JK
                through Grade 8, our honest{" "}
                <LLink href="/blog/islamic-schools-in-ottawa-guide">comparison of Islamic schools in Ottawa</LLink>{" "}
                covers the K&ndash;8 and K&ndash;12 options too.
              </LP>
            </>
          ),
        },
      ]}
      faqs={faqs}
      related={[
        {
          href: "/islamic-preschool-ottawa",
          title: "Islamic Preschool in Ottawa",
          text: "A full-day preschool for ages 2.5 to 4, with spaces available now.",
        },
        {
          href: "/blog/islamic-schools-in-ottawa-guide",
          title: "Islamic Schools in Ottawa Compared",
          text: "Every full-time Islamic school and kindergarten in Ottawa, side by side.",
        },
        {
          href: "/blog/junior-kindergarten-ottawa-guide",
          title: "Junior Kindergarten in Ottawa: 2027 Guide",
          text: "Age cut-offs, registration dates, and public vs. private options for JK.",
        },
      ]}
      ctaHeading="See the QAF classroom for yourself."
      ctaText="Book a tour, meet our teachers and watch a real morning work cycle."
    />
  );
}
