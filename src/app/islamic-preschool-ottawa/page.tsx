import type { Metadata } from "next";
import LandingPage, { LP, LLink, LList, LTable } from "@/components/LandingPage";

const PATH = "/islamic-preschool-ottawa";

export const metadata: Metadata = {
  title: "Islamic Preschool in Ottawa · Ages 2.5–4 · Now Enrolling",
  description:
    "QAF's Islamic preschool in Ottawa for ages 2.5 to 4: a full day, 9 AM–4 PM, of duas, Arabic, play-based learning and Islamic adab. $690/month. Spaces available now at 900 Dynes Rd.",
  keywords: [
    "Islamic preschool Ottawa",
    "Islamic daycare Ottawa",
    "Muslim daycare Ottawa",
    "Muslim preschool near me",
    "Arabic daycare Ottawa",
    "Islamic nursery Ottawa",
  ],
  alternates: { canonical: PATH },
  openGraph: {
    title: "Islamic Preschool in Ottawa · Ages 2.5–4 · QAF School",
    description:
      "A full-day Islamic preschool for ages 2.5 to 4 in Ottawa, with daily duas, Arabic and play-based learning. Spaces available now.",
    url: PATH,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "QAF School classroom in Ottawa" }],
  },
};

const faqs = [
  {
    q: "Is there an Islamic daycare or preschool in Ottawa?",
    a: "Yes. QAF School at 900 Dynes Rd, just off Prince of Wales Drive, runs a full-day Islamic preschool for children aged 2.5 to 4, Monday to Friday from 9:00 AM to 4:00 PM. Children learn daily duas, Arabic words and songs, and Islamic manners through play. Spaces are available now.",
  },
  {
    q: "What ages does QAF's preschool take?",
    a: "Children aged 2.5 to 4. When your child is old enough for Junior Kindergarten (the year they turn 4), they can move into QAF's full-day JK and SK program in the same school.",
  },
  {
    q: "How much does QAF's preschool cost?",
    a: "Tuition is $690 a month, the same as JK and SK. Ask us about the annual resource fee and the sibling discount when you book your tour.",
  },
  {
    q: "Is QAF a licensed child care centre?",
    a: "No. QAF's preschool is a private program run by QAF School, not a licensed child care centre. That means the reduced fees under the Canada-wide child care plan (CWELCC) and the City of Ottawa child care fee subsidy do not apply to QAF tuition. We are happy to answer any questions about our program, staff and safety practices during your visit.",
  },
  {
    q: "What are the hours?",
    a: "Drop-off is from 8:45 to 9:00 AM and the day runs from 9:00 AM to 4:00 PM, Monday to Friday, with pick-up from 4:00 to 4:15 PM. QAF does not offer before- or after-care.",
  },
  {
    q: "Do we need to speak Arabic at home?",
    a: "No. Many QAF families don't speak Arabic. Young children pick up Arabic naturally through songs, greetings, stories and daily routines, and you don't need to teach it at home.",
  },
  {
    q: "What about food?",
    a: "Families pack lunch and snacks from home. All food brought to school must be halal, and QAF is a nut-free facility. Children say bismillah and learn the manners of eating together every day.",
  },
  {
    q: "Can my child start now?",
    a: "Yes. Preschool spaces are available now, and children can start during the school year. Submit an inquiry and we'll contact you to book a visit.",
  },
];

export default function IslamicPreschoolOttawa() {
  return (
    <LandingPage
      path={PATH}
      breadcrumb="Islamic Preschool"
      eyebrow="Ages 2.5–4 · Now enrolling · Spaces available"
      title="Islamic Preschool in Ottawa"
      intro={
        <p>
          A warm, full-day Islamic preschool for children aged 2.5 to 4, where
          little ones learn their first duas, hear Arabic every day and grow
          through play, with Muslim educators who share your values.
        </p>
      }
      programParam="preschool"
      facts={[
        { label: "Ages", value: "2.5 to 4" },
        { label: "Hours", value: "9:00 AM – 4:00 PM, Mon–Fri" },
        { label: "Tuition", value: "$690/month" },
        { label: "Start", value: "Now, spaces open" },
      ]}
      photos={[
        { src: "/gallery/IMG_1804.jpg", alt: "Young children learning through play at QAF" },
        { src: "/gallery/IMG_1800.jpg", alt: "Child showing Arabic letter art" },
        { src: "/gallery/IMG_1817.jpg", alt: "Parachute play outdoors" },
      ]}
      sections={[
        {
          heading: "What parents look for in a Muslim daycare, and how QAF does it",
          body: (
            <>
              <LP>
                When parents search for an Islamic daycare or Muslim preschool,
                they are usually looking for the same few things. Here is how
                each one shows up in a QAF day.
              </LP>
              <LList
                items={[
                  <><strong className="text-text">Islam in the everyday.</strong> Bismillah before meals, short duas for waking, eating and leaving home, and the stories of the Prophets told simply and warmly.</>,
                  <><strong className="text-text">Arabic from the start.</strong> Arabic greetings, songs, colours and numbers, so children absorb the language at the age they learn it most easily.</>,
                  <><strong className="text-text">Adab through play.</strong> Sharing, saying salam, kind words and taking turns, practised again and again in play.</>,
                  <><strong className="text-text">Halal and nut-free.</strong> Lunches are packed from home and must be halal, and the school is nut-free.</>,
                  <><strong className="text-text">Muslim educators.</strong> Our team includes registered early childhood educators and Arabic specialists.</>,
                  <><strong className="text-text">You stay in the loop.</strong> Photos and updates from the classroom through ClassDojo, and direct messages with your child&rsquo;s teacher.</>,
                ]}
              />
            </>
          ),
        },
        {
          heading: "A preschool day at QAF",
          body: (
            <>
              <LP>
                Little ones thrive on rhythm. Each day follows a predictable
                flow with plenty of play, outdoor time and rest.
              </LP>
              <LTable
                head={["Time", "What happens"]}
                rows={[
                  ["8:45 – 9:00", "Drop-off and Arabic greetings"],
                  ["Morning", "Circle time with duas and a short surah, then hands-on play: puzzles, practical life, early letters and counting"],
                  ["Late morning", "Outdoor play and movement"],
                  ["Midday", "Lunch with bismillah and table manners, then rest time"],
                  ["Afternoon", "Arabic songs and stories, art, sensory play and Prophet stories"],
                  ["4:00 – 4:15", "Closing dua and pick-up"],
                ]}
              />
            </>
          ),
        },
        {
          heading: "From preschool straight into JK and SK",
          body: (
            <LP>
              Preschool is the first step. When your child reaches Junior
              Kindergarten age, the year they turn 4, they can move into
              QAF&rsquo;s{" "}
              <LLink href="/islamic-kindergarten-ottawa">full-day Islamic kindergarten</LLink>{" "}
              in the same building, with teachers and routines they already
              know. There, the{" "}
              <LLink href="/program">JK and SK program</LLink> adds
              Ontario-aligned literacy and numeracy, Quran memorization from
              Juz Amma and daily{" "}
              <LLink href="/arabic-kindergarten-ottawa">Arabic immersion</LLink>.
            </LP>
          ),
        },
        {
          heading: "Tuition and what to know before you apply",
          body: (
            <>
              <LP>
                Preschool tuition is <strong className="text-text">$690 a month</strong>,
                the same as JK and SK, with a sibling discount. QAF is a private
                Islamic school, and our preschool is not a licensed child care
                centre, so CWELCC reduced fees and City of Ottawa fee subsidy
                don&rsquo;t apply. If those matter to your family, our{" "}
                <LLink href="/blog/muslim-daycare-ottawa-guide">guide to Muslim daycare in Ottawa</LLink>{" "}
                lists licensed options, and{" "}
                <LLink href="/blog/daycare-vs-preschool-vs-kindergarten-ontario">daycare vs. preschool vs. kindergarten</LLink>{" "}
                explains the differences.
              </LP>
              <LP>
                See <LLink href="/admissions">admissions</LLink> for the steps
                to enrol, or{" "}
                <LLink href="/inquiry?program=preschool">submit an inquiry</LLink>{" "}
                and we&rsquo;ll contact you within two business days to book a
                visit.
              </LP>
            </>
          ),
        },
      ]}
      faqs={faqs}
      related={[
        {
          href: "/islamic-kindergarten-ottawa",
          title: "Islamic Kindergarten in Ottawa",
          text: "Full-day JK and SK for ages 4 and 5, the next step after preschool.",
        },
        {
          href: "/blog/muslim-daycare-ottawa-guide",
          title: "Islamic Daycare & Muslim Preschools in Ottawa",
          text: "What to check (halal food, duas, Arabic, licensing) and every option we could verify.",
        },
        {
          href: "/blog/daycare-vs-preschool-vs-kindergarten-ontario",
          title: "Daycare vs. Preschool vs. Kindergarten",
          text: "How each works in Ontario, what it costs and which fits your child's age.",
        },
      ]}
      ctaHeading="Preschool spaces are open now."
      ctaText="Book a visit, meet our educators and see where your little one would spend the day."
    />
  );
}
