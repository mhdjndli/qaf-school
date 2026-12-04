import type { Metadata } from "next";
import LandingPage, { LP, LLink, LList } from "@/components/LandingPage";

const PATH = "/arabic-kindergarten-ottawa";

export const metadata: Metadata = {
  title: "Arabic Immersion Kindergarten & Preschool in Ottawa",
  description:
    "Daily Arabic for ages 2.5–5 at QAF in Ottawa: an Arabic immersion preschool and JK/SK where children hear, speak and read Arabic every day. No Arabic at home needed.",
  keywords: [
    "Arabic kindergarten Ottawa",
    "Arabic daycare Ottawa",
    "Arabic preschool Ottawa",
    "Arabic immersion school Ottawa",
    "Arabic school for kids Ottawa",
    "bilingual Arabic English kindergarten",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    title: "Arabic Immersion Kindergarten & Preschool in Ottawa · QAF School",
    description:
      "Children aged 2.5 to 5 hear, speak and read Arabic every day at QAF in Ottawa.",
    url: PATH,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "QAF School classroom in Ottawa" }],
  },
};

const faqs = [
  {
    q: "Is there an Arabic kindergarten or daycare in Ottawa?",
    a: "Yes. QAF School at 900 Dynes Rd in Ottawa uses Arabic every day in its full-day preschool (ages 2.5 to 4) and its Junior and Senior Kindergarten (ages 4 and 5). Children hear Arabic in greetings, songs, stories and routines, and learn to read and write the Arabic letters.",
  },
  {
    q: "Do we need to speak Arabic at home?",
    a: "No. Many QAF families don't speak Arabic. Young children are natural language learners, and the classroom does the teaching. You don't need to teach Arabic at home.",
  },
  {
    q: "Which Arabic do you teach, standard or dialect?",
    a: "Children learn Modern Standard Arabic (fusha), the Arabic of books and the language closest to the Quran. Children who speak a dialect at home build on it and learn to bridge it with fusha.",
  },
  {
    q: "Is English taught too?",
    a: "Yes. English is used for literacy and numeracy in line with Ontario's Kindergarten Program, so children are ready for Grade 1 in any Ontario school while building strong Arabic.",
  },
  {
    q: "What does it cost?",
    a: "Tuition is $690 a month for preschool, JK and SK. For kindergarten, there is also a $190 annual resource fee. Ask us about the sibling discount.",
  },
  {
    q: "What about older children?",
    a: "QAF Sunday Camp, for ages 8 to 15, teaches Arabic reading and writing alongside Quran, math and STEM, and soccer every Sunday at the same address.",
  },
];

export default function ArabicKindergartenOttawa() {
  return (
    <LandingPage
      path={PATH}
      breadcrumb="Arabic Kindergarten"
      eyebrow="Daily Arabic · Ages 2.5–5 · No Arabic at home needed"
      title="Arabic Immersion Kindergarten in Ottawa"
      intro={
        <p>
          At QAF, Arabic isn&rsquo;t a weekend class. It&rsquo;s part of every
          day, in our preschool for ages 2.5 to 4 and our full-day JK and SK
          for ages 4 and 5, so children grow up hearing, speaking and reading
          the language of the Quran.
        </p>
      }
      facts={[
        { label: "Ages", value: "2.5–5 (Preschool, JK, SK)" },
        { label: "Hours", value: "9:00 AM – 4:00 PM, Mon–Fri" },
        { label: "Tuition", value: "$690/month" },
        { label: "Location", value: "900 Dynes Rd, Ottawa" },
      ]}
      photos={[
        { src: "/gallery/IMG_1800.jpg", alt: "Child showing Arabic letter art" },
        { src: "/gallery/IMG_1803.jpg", alt: "Classroom learning activity" },
        { src: "/gallery/IMG_1806.jpg", alt: "Children during group time" },
      ]}
      sections={[
        {
          heading: "How Arabic fits into a QAF day",
          body: (
            <>
              <LP>
                Children learn a language best by living in it. At QAF,
                Arabic is woven through the whole day:
              </LP>
              <LList
                items={[
                  "Arabic greetings at drop-off and through the day",
                  "Morning circle with duas, a short surah and Arabic songs",
                  "Arabic conversation at lunch, with bismillah and table manners",
                  "A dedicated Arabic lesson in the afternoon, alternating with Islamic Studies",
                  "Stories, songs and games in Arabic",
                  "Arabic letters introduced at the right pace for each age, from recognizing letters to writing simple words",
                ]}
              />
            </>
          ),
        },
        {
          heading: "Arabic for every age at QAF",
          body: (
            <>
              <LP>
                <strong className="text-text">Preschool (ages 2.5 to 4):</strong>{" "}
                Arabic words, songs, colours and numbers, learned through play.
                See our <LLink href="/islamic-preschool-ottawa">Islamic preschool</LLink>.
              </LP>
              <LP>
                <strong className="text-text">JK and SK (ages 4 and 5):</strong>{" "}
                By the end of SK, children recognize the Arabic letters in all
                positions, hold a simple conversation in Arabic and recite
                7 to 10 short surahs with their meanings. See our{" "}
                <LLink href="/islamic-kindergarten-ottawa">Islamic kindergarten</LLink>{" "}
                and the full <LLink href="/program">JK and SK program</LLink>.
              </LP>
              <LP>
                <strong className="text-text">Ages 8 to 15:</strong> Arabic
                reading and writing every Sunday at{" "}
                <LLink href="/sunday-camp">QAF Sunday Camp</LLink>.
              </LP>
            </>
          ),
        },
        {
          heading: "For families who don't speak Arabic",
          body: (
            <LP>
              Many of our families don&rsquo;t speak Arabic at home, and their
              children do just as well. Young children pick up the sounds and
              rhythms of a new language far more easily than adults do, so you
              don&rsquo;t need to teach Arabic at home. Read{" "}
              <LLink href="/blog/arabic-for-non-arab-muslims">Arabic for non-Arab Muslim families</LLink>{" "}
              and why{" "}
              <LLink href="/blog/why-early-arabic-immersion-matters">early Arabic immersion matters</LLink>.
            </LP>
          ),
        },
        {
          heading: "For Arabic-speaking families",
          body: (
            <LP>
              If your child speaks a dialect at home, QAF helps them connect it
              to fusha, the standard Arabic of books and the language closest
              to the Quran, so they learn to read and write what they already
              speak. Our guides to{" "}
              <LLink href="/blog/fusha-vs-dialect-for-kids">fusha vs. dialect</LLink>{" "}
              and{" "}
              <LLink href="/blog/arabic-for-heritage-speakers">Arabic for heritage speakers</LLink>{" "}
              explain how.
            </LP>
          ),
        },
        {
          heading: "Arabic and English, side by side",
          body: (
            <LP>
              English is used for literacy and numeracy in line with
              Ontario&rsquo;s Kindergarten Program, so children leave ready for
              Grade 1 in English, French immersion or Islamic schools. Compare
              models in our guides to{" "}
              <LLink href="/blog/arabic-immersion-kindergarten">Arabic immersion kindergarten</LLink>{" "}
              and{" "}
              <LLink href="/blog/bilingual-arabic-english-kindergarten">bilingual Arabic-English kindergarten</LLink>.
            </LP>
          ),
        },
      ]}
      faqs={faqs}
      related={[
        {
          href: "/islamic-kindergarten-ottawa",
          title: "Islamic Kindergarten in Ottawa",
          text: "Full-day JK and SK for ages 4 and 5 with Arabic, Quran and Islamic values.",
        },
        {
          href: "/islamic-preschool-ottawa",
          title: "Islamic Preschool in Ottawa",
          text: "A full-day preschool for ages 2.5 to 4, with spaces available now.",
        },
        {
          href: "/blog/arabic-classes-for-kids-ottawa",
          title: "Arabic Classes for Kids in Ottawa",
          text: "Weekend, board and online options for school-age children.",
        },
      ]}
      ctaHeading="Hear the Arabic in our classroom."
      ctaText="Book a visit and see how children aged 2.5 to 5 learn Arabic every day at QAF."
    />
  );
}
