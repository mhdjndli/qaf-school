import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { posts, getPostBySlug, getRelatedPosts } from "@/data/blog-posts";
import type { BlogFAQ } from "@/data/blog-posts";
import { renderMarkdownPost } from "@/lib/markdown";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

// Native <details> keeps every answer in the HTML (crawlable) with no client JS.
function FAQItem({ q, a }: BlogFAQ) {
  return (
    <details className="group bg-warm-white rounded-lg border border-card-line overflow-hidden">
      <summary className="cursor-pointer list-none px-6 py-4 flex justify-between items-center gap-4 hover:bg-orange/[0.03] transition-colors [&::-webkit-details-marker]:hidden">
        <h3 className="font-semibold text-text text-[0.95rem]">{q}</h3>
        <span className="text-orange transition-transform flex-shrink-0 group-open:rotate-180">
          &#9660;
        </span>
      </summary>
      <div className="px-6 pb-5 text-text-light text-[0.93rem] leading-relaxed">{a}</div>
    </details>
  );
}

// Mid-article conversion box: QAF's weekly programs, plus a pointer for families of younger children.
function MidArticleCTA() {
  return (
    <aside aria-label="QAF programs" className="my-12 rounded-xl overflow-hidden border border-card-line shadow-sm">
      <div className="bg-gradient-to-r from-orange to-red px-6 py-4">
        <p className="font-heading text-xl font-bold text-white">Looking for a weekly Quran and Arabic program in Ottawa?</p>
      </div>
      <div className="grid md:grid-cols-2 bg-warm-white">
        <div className="p-6 md:border-r border-card-line">
          <p className="text-xs font-semibold uppercase tracking-wide text-green">Ages 8&ndash;15 &middot; Sundays 11&ndash;3</p>
          <p className="font-heading text-lg font-bold text-text mt-1">QAF Sunday Camp</p>
          <p className="text-text-light text-sm mt-2 leading-relaxed">
            Quran in small groups by level, Arabic reading and writing, math &amp; STEM, and soccer every Sunday at 900 Dynes Rd. $190/month, September to June.
          </p>
          <Link href="/sunday-camp" className="inline-block mt-4 bg-green text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity">
            See Sunday Camp &rarr;
          </Link>
        </div>
        <div className="p-6 border-t md:border-t-0 border-card-line">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-dark">Ages 9&ndash;13 &middot; Tuesdays 6&ndash;8:30 PM</p>
          <p className="font-heading text-lg font-bold text-text mt-1">QAF Tuesday Program</p>
          <p className="text-text-light text-sm mt-2 leading-relaxed">
            A weekday evening of Quran, Tajweed and Sira. This year&rsquo;s class is full; join the waitlist to hear when a spot opens.
          </p>
          <Link href="/tuesday" className="inline-block mt-4 bg-orange text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-orange-dark transition-colors">
            Join the waitlist &rarr;
          </Link>
        </div>
      </div>
      <p className="bg-cream border-t border-card-line px-6 py-3 text-sm text-text-light">
        Child aged 2.5 to 5? Our partner, Rooted Faith Islamic Academy, runs a full-day Islamic preschool and JK/SK at the same address:{" "}
        <a href="https://rootedfaith.ca" className="text-orange-dark font-medium hover:underline">rootedfaith.ca</a>.
      </p>
    </aside>
  );
}

function BP({ children }: { children: React.ReactNode }) {
  return <p className="text-text-light leading-relaxed">{children}</p>;
}
function BH2({ children }: { children: React.ReactNode }) {
  return <h2 className="font-heading text-2xl font-bold text-text pt-4">{children}</h2>;
}
function BL({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-orange-dark font-medium hover:underline">
      {children}
    </Link>
  );
}
function BList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-3 ml-1">
      {items.map((item, i) => (
        <li key={i} className="pl-6 relative text-text-light leading-relaxed before:content-['\25B8'] before:absolute before:left-0 before:text-orange">
          {item}
        </li>
      ))}
    </ul>
  );
}
function BCallout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-cream rounded-lg p-6 mt-8 border border-card-line">
      <p className="text-text font-medium">{children}</p>
    </div>
  );
}


function ArabicClassesKidsContent() {
  return (
    <div className="space-y-6">
      <BP>
        When parents search for &ldquo;Arabic classes for kids,&rdquo; they usually mean one of three very different things: a school where Arabic is spoken all day, a weekend class where children learn to read and write, or a private tutor. Each can work. Each works best at a different age and for a different goal. This guide helps Ottawa families match the option to the child.
      </BP>

      <BH2>Option 1: Daily Immersion (Best for Ages 4 to 6)</BH2>
      <BP>
        Young children do not learn languages the way adults do. Between roughly ages 3 and 6, they absorb sounds, vocabulary, and sentence patterns simply by living inside a language. That is why daily immersion is so powerful in the early years: Arabic is not a subject, it is the language of greetings, songs, routines, and play. Rooted Faith explains the research behind this in{" "}
        <BX href="https://rootedfaith.ca/blog/why-early-arabic-immersion-matters">why early Arabic immersion matters</BX>.
      </BP>
      <BP>
        QAF&rsquo;s own programs start at age 8. For younger children, our partner, Rooted Faith Islamic Academy, runs a full-day Islamic preschool (2.5 to 4) and JK/SK (4 to 5) at the same address, with Arabic every day. See{" "}
        <BX href="https://rootedfaith.ca/arabic-kindergarten-ottawa">Arabic kindergarten at Rooted Faith</BX>.
      </BP>

      <BH2>Option 2: Weekend Arabic School (Best for School-Age Children)</BH2>
      <BP>
        For children who attend public school during the week, a weekend program is the most practical way to build real Arabic literacy. The best ones group children by level, focus on reading and writing with steady practice, and pair Arabic with Quran so the two reinforce each other. Many masajid and community centres in Ottawa run Saturday or Sunday programs.
      </BP>
      <BP>
        QAF&rsquo;s own <BL href="/sunday-camp">Sunday Camp</BL> is built for ages 8 to 15. Every Sunday from 11 AM to 3 PM, children have a Quran class in small groups by level, an Arabic reading and writing class, math and STEM, and an hour of soccer or indoor play. Juniors work on letters and reading fluency; seniors move into writing and everyday vocabulary. It runs September to June for $190 a month, month to month.
      </BP>

      <BH2>Option 3: Tutoring and Online Classes</BH2>
      <BP>
        One-on-one tutoring is flexible and can target exactly where a child is stuck. Online classes widen the choice of teachers. The trade-offs: young children often struggle to stay engaged on a screen, and learning alone means missing the peer motivation that makes language feel alive. Tutoring works best as a supplement for older children who already have a foundation, or for a specific goal like preparing for a reading level.
      </BP>

      <BH2>Questions to Ask Any Arabic Program</BH2>
      <BList
        items={[
          "Are children grouped by level, or by age only?",
          "Which variety of Arabic is taught: Modern Standard Arabic, a spoken dialect, or both?",
          "What does progress look like after one term, and how is it reported to parents?",
          "How large are the classes, and who teaches them?",
          "Is the program designed for families who don't speak Arabic at home?",
          "What practice, if any, is expected at home each week?",
        ]}
      />

      <BH2>Helping at Home When You Don&rsquo;t Speak Arabic</BH2>
      <BP>
        Many families do not speak Arabic at home, and their children still thrive. You do not need to teach the language yourself. What helps most is consistency and warmth: play Arabic songs and stories in the car, ask your child to teach you one word a day, label a few things around the house, listen to Quran recitation together, and set aside ten minutes for reading practice on most days. Children love being the expert, and their confidence grows every time they teach a parent something new.
      </BP>

      <BH2>Choosing by Age</BH2>
      <BP>
        If your child is 4 or 5, daily immersion in kindergarten gives the strongest foundation you will ever be able to give. If your child is in elementary or middle school, a structured weekend program with Quran and Arabic together, plus a little practice at home, builds lasting literacy. Either way, the best Arabic class is one your child looks forward to.
      </BP>

      <BCallout>
        Questions about Arabic at QAF?{" "}
        <Link href="/sunday-camp" className="text-orange-dark font-semibold hover:underline">Reserve a Sunday Camp spot</Link>{" "}
        for ages 8 to 15, or{" "}
        <Link href="/contact" className="text-orange-dark font-semibold hover:underline">contact us</Link>{" "}
        with your questions.
      </BCallout>
    </div>
  );
}

function QuranClassesKidsContent() {
  return (
    <div className="space-y-6">
      <BP>
        For many Muslim families in Ottawa, the weekday is public school and the weekend is where Islamic learning happens. A good weekend program can become the anchor of a child&rsquo;s relationship with the Quran, with Arabic, and with other Muslim kids. A poor one becomes the thing they beg to skip. Here is how to tell the difference, and how to choose the right Quran classes for your child.
      </BP>

      <BH2>What a Great Weekend Islamic Program Includes</BH2>
      <BList
        items={[
          <><strong className="text-text">Quran by level, not just by age.</strong> A ten-year-old who is still learning letters and a ten-year-old who reads fluently need different classes.</>,
          <><strong className="text-text">Arabic reading and writing.</strong> Quran recitation improves fastest when children can actually read the script with confidence.</>,
          <><strong className="text-text">Adab and identity.</strong> Children should leave knowing more about how to be Muslim, not just more verses.</>,
          <><strong className="text-text">Friends and movement.</strong> Kids return happily to places where they have friends and where they get to run around.</>,
          <><strong className="text-text">Clear communication with parents.</strong> You should know what your child is working on and how to help at home.</>,
        ]}
      />

      <BH2>Recitation, Tajweed, and Hifz: Know Your Goal</BH2>
      <BP>
        &ldquo;Quran classes&rdquo; covers a range of goals. <strong className="text-text">Recitation</strong> classes teach children to read the Quran correctly and fluently, usually with steady memorization of shorter surahs. <strong className="text-text">Tajweed</strong> focuses on the rules of beautiful, correct pronunciation. <strong className="text-text">Hifz</strong> programs aim to memorize the whole Quran and require intensive daily review, often in a full-time or daily after-school setting. For most children in a weekend program, strong recitation and consistent memorization is the right goal, and it is the foundation for hifz later if your family chooses it.
      </BP>

      <BH2>Questions to Ask Before You Enrol</BH2>
      <BList
        items={[
          "How are Quran groups divided, and how many children are in each?",
          "How will I know what my child is memorizing and how they are progressing?",
          "What happens in the rest of the day besides Quran?",
          "What does the program cost for the full year, and is there a long-term commitment?",
          "What is the food policy, and is the facility nut-free?",
          "May my child try a class before we commit?",
        ]}
      />

      <BH2>How QAF Sunday Camp Works</BH2>
      <BP>
        <BL href="/sunday-camp">QAF Sunday Camp</BL> is our weekend program for ages 8 to 15, every Sunday from 11 AM to 3 PM at 900 Dynes Rd. Instead of scattering Quran, Arabic, and tutoring across separate weeknights, it brings them together in one afternoon:
      </BP>
      <BList
        items={[
          <><strong className="text-text">11:00 to 12:00, Quran:</strong> recitation and memorization in small groups by level. Children review what they hold and add new verses at their own pace.</>,
          <><strong className="text-text">12:00 to 12:45, Arabic:</strong> reading and writing. Juniors build reading fluency; seniors move into writing and vocabulary.</>,
          <><strong className="text-text">12:45 to 1:15, break and snack</strong> with friends.</>,
          <><strong className="text-text">1:15 to 2:00, math and STEM:</strong> puzzles, building challenges, and experiments.</>,
          <><strong className="text-text">2:00 to 3:00, soccer</strong> on the field beside the school in warm months, and indoor games through the Ottawa winter.</>,
        ]}
      />
      <BP>
        There are two classes, juniors and seniors, each with their own room and teacher. Tuition is $190 a month from September to June, month to month, with no long-term commitment. Your family does not need to speak Arabic at home.
      </BP>

      <BH2>A Weekday Option: The Tuesday Program</BH2>
      <BP>
        For ages 9 to 13, QAF also runs a <BL href="/tuesday">Tuesday evening program</BL> from 6:00 to 8:30 PM focused on Quran, Tajweed and Sira. It is currently full, but the waitlist is open.
      </BP>

      <BH2>For Younger Children</BH2>
      <BP>
        QAF&rsquo;s programs start at age 8. If your child is 2.5 to 5, our partner, Rooted Faith Islamic Academy, runs a full-day Islamic preschool (2.5 to 4) and JK/SK (4 to 5) at the same address, with Quran part of every day. See{" "}
        <BX href="https://rootedfaith.ca">rootedfaith.ca</BX>, or read about{" "}
        <BX href="https://rootedfaith.ca/blog/building-islamic-identity-in-early-years">building Islamic identity in the early years</BX>.
      </BP>

      <BH2>Making It Stick at Home</BH2>
      <BP>
        Weekend learning sticks when it shows up during the week. Ten minutes of review after Fajr or before bed, listening to the surah your child is memorizing in the car, and asking them to lead a short recitation at home all turn one afternoon a week into a daily habit. Above all, keep the Quran joyful. A child who loves coming back each week will go further than one who is pushed.
      </BP>

      <BCallout>
        Looking for a weekend Islamic program in Ottawa?{" "}
        <Link href="/sunday-camp" className="text-orange-dark font-semibold hover:underline">See Sunday Camp and reserve a spot</Link>, or browse this{" "}
        <a href="https://rootedfaith.ca/blog/islamic-schools-in-ottawa-guide" className="text-orange-dark font-semibold hover:underline">guide to Islamic schools in Ottawa</a>.
      </BCallout>
    </div>
  );
}


// External link to another organization's site (opens in a new tab).
function BX({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="text-orange-dark font-medium hover:underline">
      {children}
    </a>
  );
}
function BH3({ children }: { children: React.ReactNode }) {
  return <h3 className="font-heading text-xl font-bold text-text pt-2">{children}</h3>;
}
function BTable({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-card-line">
      <table className="w-full bg-white text-sm">
        <thead className="bg-orange text-white">
          <tr>
            {head.map((h) => (
              <th key={h} className="py-3 px-4 text-left font-semibold whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-card-line last:border-0 align-top">
              {r.map((c, j) => (
                <td key={j} className={`py-3 px-4 text-text-light ${j === 0 ? "font-semibold text-text" : ""}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WeekendIslamicSchoolsContent() {
  return (
    <div className="space-y-6">
      <BP>
        Most Muslim children in Ottawa go to public or Catholic school during the week, so for many families the weekend is where Quran, Arabic, and Islamic Studies happen. The good news: Ottawa has more weekend options than most parents realize, from mosque Sunday schools to free Arabic classes run by the school boards. The hard part is that the information is scattered across a dozen websites, PDFs, and Facebook posts. We pulled it together in one place, organized by part of the city.
      </BP>
      <BCallout>
        <strong>How we built this list:</strong> every program below was checked against its organizer&rsquo;s own website in October 2026. Mosques and community groups often update schedules late in the summer, and some only run classes when enough children register, so always confirm days, ages, and fees directly before you enrol. Spot something out of date?{" "}
        <Link href="/contact" className="text-orange-dark font-semibold hover:underline">Let us know</Link> and we will fix it.
      </BCallout>

      <BH2>At a Glance: Weekend Islamic Programs in Ottawa</BH2>
      <BTable
        head={["Program", "Area", "When", "Focus"]}
        rows={[
          ["OMA Sunday School", "Central (Ottawa Main Mosque)", "Sun 9:30 AM–1:00 PM", "Quran reading, Islamic basics"],
          ["AlFajr School (OMA)", "Central (Ottawa Main Mosque)", "Sun 1:30–4:30 PM", "Quran, Islamic Studies"],
          ["Om Al-Qura School", "Central (Melrose Ave)", "Sat 12:30–4:30 PM", "Arabic, Quran, Islamic Studies"],
          ["Alnour School", "Westboro & Kanata", "Sat 9:30 AM–2:30 PM", "Arabic, Quran, Islamic education"],
          ["Dar-Ul-Huda School (AICP)", "East-central (St. Laurent Blvd)", "Sat morning", "Arabic, Quran"],
          ["KMA Hikmah Saturday School", "Kanata", "Saturdays", "Quran, Islamic Studies, Arabic, Urdu"],
          ["Masjid Bilal Quran Program", "Orléans", "Sat & Sun late morning; weekday evenings", "Quran reading, tajweed, memorization"],
          ["QAF Sunday Camp", "Nepean (Dynes Rd)", "Sun 11 AM–3 PM", "Quran, Arabic, STEM, soccer"],
          ["OCDSB & OCSB Arabic classes", "Sites across the city", "Sat 9:30 AM–12:00 PM", "Arabic language (free)"],
        ]}
      />

      <BH2>Free Option First: School-Board Arabic Classes</BH2>
      <BP>
        Many parents do not know that Ottawa&rsquo;s English school boards run <strong className="text-text">free Arabic classes</strong> for elementary students through their International Languages programs. They teach the language rather than Quran or Islamic Studies, but they are an excellent, low-cost foundation that makes Quran reading easier later.
      </BP>
      <BList
        items={[
          <><strong className="text-text">OCDSB International Languages (JK to Grade 8).</strong> Saturday mornings from 9:30 to 12:00 at schools across the city, including Bayshore, Knoxdale, Broadview Avenue, Cambridge Street, Carleton Heights, Charles H. Hulse, Blossom Park, Sawmill Creek, Farley Mowat (Barrhaven), Vimy Ridge (Findlay Creek), Roch Carrier (Kanata), Westwind (Stittsville), and Fallingbrook (Orléans). There are also online Saturday and after-school options. Open to students from any board; free for Ontario residents apart from a small activity fee. Details on the{" "}
            <BX href="https://www.ocdsb.ca/programs-learning/continuing-education/international-languages-program/international-indigenous-languages-elementary-program">OCDSB International Languages page</BX>.</>,
          <><strong className="text-text">OCSB International Languages (JK to Grade 8).</strong> Saturday mornings from 9:30 to 12:00 at St. Patrick&rsquo;s High School (Alta Vista), St. Mother Teresa High School (Barrhaven), and St. Matthew High School (Orléans), plus an online beginner class for Grades 2 to 8. Free for Ontario residents apart from a small materials fee, and registration stays open through the school year. Details on the{" "}
            <BX href="https://conted.ocsb.ca/elementary/international-languages-elementary/">OCSB Continuing Education site</BX>.</>,
        ]}
      />

      <BH2>Central Ottawa</BH2>
      <BH3>Ottawa Muslim Association (Ottawa Main Mosque), 251 Northwestern Ave</BH3>
      <BP>
        The OMA hosts several weekend programs under one roof. <strong className="text-text">OMA Sunday School</strong> runs Sundays from 9:30 AM to 1:00 PM from September to June for children six and up, teaching Quran reading and the foundations of Islam, with some of the most affordable fees in the city (published at $100 per year for one child for 2026/27). <strong className="text-text">AlFajr School</strong> runs Sunday afternoons from 1:30 to 4:30 with Quran and Islamic subjects. For children who want to go deeper into recitation and memorization, the mosque&rsquo;s Ottawa Qur&rsquo;an Institute offers <strong className="text-text">Tarteel Juniors</strong> for ages 6 to 18. See{" "}
        <BX href="https://ss.ottawamosque.ca/">OMA Sunday School</BX>,{" "}
        <BX href="https://alfajr.ottawamosque.ca/">AlFajr School</BX>, and{" "}
        <BX href="https://ottawamosque.ca/tarteel/">Tarteel</BX>.
      </BP>
      <BH3>Om Al-Qura School, 35 Melrose Ave</BH3>
      <BP>
        A Saturday-afternoon school (12:30 to 4:30) teaching Arabic, Quran, and Islamic Studies, listed through the Ottawa Main Mosque&rsquo;s education page. Classes run when enough students register, so contact them early. More at{" "}
        <BX href="https://omalqura.ottawamosque.ca/">omalqura.ottawamosque.ca</BX>.
      </BP>
      <BH3>Alnour School (Westboro campus at Broadview Public School)</BH3>
      <BP>
        Alnour runs a full Saturday: Arabic from 9:30 to 12:00, then Quran and Islamic education from 12:00 to 2:30, with instruction in Arabic. Published fees for 2026/27 start at $240 per child for the year, with a sibling discount. Registration is on the{" "}
        <BX href="https://www.alnourschool.ca/registration-form-2/">Alnour School website</BX>.
      </BP>
      <BH3>Dar-Ul-Huda School (AICP), 847 St. Laurent Blvd</BH3>
      <BP>
        Run by the Association of Islamic Charitable Projects, Dar-Ul-Huda offers Saturday-morning Arabic and Quran classes from age five, with materials designed for children who are not yet fluent in Arabic. Call 613-747-1444 or see the{" "}
        <BX href="https://www.aicp.ca/activities-ottawa-ontario/">AICP activities page</BX> to confirm this year&rsquo;s schedule.
      </BP>

      <BH2>West End &amp; Kanata</BH2>
      <BH3>Kanata Muslim Association, 351 Sandhill Rd</BH3>
      <BP>
        KMA runs <strong className="text-text">Hikmah Saturday School</strong> for JK to Grade 8, covering Quran, Islamic Studies in English, and Arabic and Urdu, and the <strong className="text-text">Al-Madinah Quran School</strong>, an evening program for ages 5 to 14 focused on tajweed and memorization. Hours are not published online, so contact KMA directly. See the{" "}
        <BX href="https://www.kanatamuslims.ca/education/hikmah-school">KMA education pages</BX>.
      </BP>
      <BH3>Alnour School (Kanata campus at Jack Donohue Public School)</BH3>
      <BP>
        Same Saturday schedule and fees as the Westboro campus above, for families in Kanata and Stittsville.
      </BP>

      <BH2>East End &amp; Orléans</BH2>
      <BH3>Masjid Bilal (Islamic Society of Cumberland), Orléans</BH3>
      <BP>
        Masjid Bilal offers a Quran program with two tracks: a weekday evening option (Monday to Thursday, 5:30 to 7:30 PM) and a weekend option (Saturday and Sunday, 11:00 AM to 1:00 PM), covering Quran reading, tajweed, and memorization with students placed by level. Contact the Islamic Society of Cumberland to confirm location and fees for this year.
      </BP>

      <BH2>South Ottawa, Nepean &amp; Barrhaven</BH2>
      <BH3>QAF Sunday Camp, 900 Dynes Rd</BH3>
      <BP>
        Our own weekend program, for ages 8 to 15, every Sunday from 11 AM to 3 PM near Carleton Heights. Instead of a morning of Quran alone, <BL href="/sunday-camp">Sunday Camp</BL> combines Quran in small groups by level, Arabic reading and writing, math and STEM, and soccer or indoor games, so children come back because they want to. Tuition is $190 a month, month to month, with no long-term commitment. We explain the thinking behind it in{" "}
        <BL href="/blog/quran-classes-for-kids-ottawa">Quran classes and weekend Islamic school for kids</BL>.
      </BP>
      <BH3>Hunt Club &amp; Barrhaven mosques</BH3>
      <BP>
        Masjid ar-Rahmah (Assunnah Muslims Association, 1216 Hunt Club Rd) has run a Sunday-afternoon Arabic circle for young children in recent years, and South Nepean Muslim Community (SNMC) in Barrhaven is the largest mosque in the south end. Neither had current children&rsquo;s schedules published when we checked, so contact them directly. For free Arabic in Barrhaven, the OCDSB site at Farley Mowat and the OCSB site at St. Mother Teresa are both close by.
      </BP>

      <BH2>How to Choose Between Them</BH2>
      <BList
        items={[
          <><strong className="text-text">Start with the goal.</strong> Arabic language (try the free board classes), Quran reading and memorization (a mosque program or Tarteel), or a well-rounded day your child enjoys (a program that mixes Quran with Arabic, activities, and friends).</>,
          <><strong className="text-text">Check how classes are grouped.</strong> Quran groups split by reading level, not just age, keep strong readers moving and beginners from feeling lost.</>,
          <><strong className="text-text">Count the real commitment.</strong> A two-hour Sunday class and a five-hour Saturday are very different for a child who already has a full school week.</>,
          <><strong className="text-text">Ask what happens at home.</strong> Ten minutes of daily review does more than any weekend program alone.</>,
          <><strong className="text-text">Visit once.</strong> Watch whether children look engaged or just endure it. That tells you more than any flyer.</>,
        ]}
      />

      <BH2>Looking for Full-Time Instead?</BH2>
      <BP>
        If you are weighing a full-time Islamic school rather than a weekend program, see this{" "}
        <BX href="https://rootedfaith.ca/blog/islamic-schools-in-ottawa-guide">complete list of Islamic schools in Ottawa</BX> or browse{" "}
        <BX href="https://rootedfaith.ca/blog/islamic-schools-near-me-ottawa">Islamic schools by neighbourhood</BX>. For children aged 2.5 to 5, our partner, Rooted Faith Islamic Academy, runs a full-day Islamic preschool and JK/SK at 900 Dynes Rd with Quran and Arabic every day; see{" "}
        <BX href="https://rootedfaith.ca">rootedfaith.ca</BX>.
      </BP>

      <BP>
        On weekdays, QAF also runs a <BL href="/tuesday">Tuesday evening program</BL> for ages 9 to 13 (6:00 to 8:30 PM, Quran, Tajweed and Sira). It is currently full, with a waitlist open.
      </BP>

      <BCallout>
        Want a weekend program your child actually looks forward to?{" "}
        <Link href="/sunday-camp" className="text-orange-dark font-semibold hover:underline">See QAF Sunday Camp</Link>{" "}
        and reserve a spot.
      </BCallout>
    </div>
  );
}


const contentMap: Partial<Record<string, () => React.ReactNode>> = {
  "weekend-islamic-schools-ottawa": WeekendIslamicSchoolsContent,
  "arabic-classes-for-kids-ottawa": ArabicClassesKidsContent,
  "quran-classes-for-kids-ottawa": QuranClassesKidsContent,
};

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post.relatedSlugs);
  const ContentComponent = contentMap[slug];
  const md = ContentComponent ? null : renderMarkdownPost(slug);
  const lang = post.lang ?? "en";

  return (
    <>
      {/* HERO */}
      {post.imageHasText ? (
        <section className="bg-gradient-to-br from-cream via-[#FFF3E6] to-[#FDEBD0] pt-10 md:pt-14 pb-12" lang={lang}>
          <div className="max-w-4xl mx-auto px-6">
            <nav aria-label="Breadcrumb" className="text-sm text-text-light mb-5">
              <Link href="/" className="hover:text-orange-dark">Home</Link>
              <span className="mx-2 text-orange">/</span>
              <Link href="/blog" className="hover:text-orange-dark">Blog</Link>
              <span className="mx-2 text-orange">/</span>
              <span className="text-text">{post.category}</span>
            </nav>
            <span className="bg-orange text-white text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full">
              {post.category}
            </span>
            <h1 className="font-heading text-3xl md:text-5xl font-bold text-text mt-4 leading-tight">
              {post.title}
            </h1>
            <p className="text-text-light text-lg mt-4 max-w-3xl leading-relaxed">{post.excerpt}</p>
            <p className="text-text-light/80 mt-4 text-sm">
              By the QAF Islamic Academy team &middot;{" "}
              <time dateTime={new Date(post.updated ?? post.date).toISOString().slice(0, 10)}>
                {post.updated ? `Updated ${post.updated}` : post.date}
              </time>
              {md && <> &middot; {md.readingMinutes} min read</>}
            </p>
            <div className="relative aspect-video w-full mt-8 rounded-xl overflow-hidden shadow-lg border border-card-line">
              <Image
                src={post.image}
                alt={post.imageAlt ?? post.title}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
                priority
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="relative" lang={lang}>
          <div className="relative aspect-[21/9] md:aspect-[3/1] max-h-[400px] w-full">
            <Image
              src={post.image}
              alt={post.imageAlt ?? post.title}
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="max-w-3xl mx-auto">
              <span className="bg-orange text-white text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full">
                {post.category}
              </span>
              <h1 className="font-heading text-2xl md:text-4xl lg:text-5xl font-bold text-white mt-3 leading-tight">
                {post.title}
              </h1>
              <p className="text-white/80 mt-3 text-sm">
                {post.updated ? `Updated ${post.updated}` : post.date}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ARTICLE BODY */}
      <section className="py-16">
        <article className="max-w-3xl mx-auto px-6" lang={lang}>
          {ContentComponent && <ContentComponent />}
          {md && (
            <>
              {/* Intro + key takeaways first, then the table of contents, then the body. */}
              <div className="qaf-prose" dangerouslySetInnerHTML={{ __html: md.intro }} />
              {md.toc.length > 2 && (
                <nav aria-label="Table of contents" className="bg-cream rounded-lg border border-card-line p-6 my-10">
                  <p className="font-heading text-lg font-bold text-text mb-3">In this guide</p>
                  <ol className="space-y-1.5 list-decimal list-inside marker:text-orange marker:font-semibold">
                    {md.toc.map((t) => (
                      <li key={t.id} className="text-[0.95rem]">
                        <a href={`#${t.id}`} className="text-text-light hover:text-orange-dark hover:underline">
                          {t.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <div className="qaf-prose" dangerouslySetInnerHTML={{ __html: md.bodyFirst }} />
              {md.bodyRest && <MidArticleCTA />}
              {md.bodyRest && <div className="qaf-prose" dangerouslySetInnerHTML={{ __html: md.bodyRest }} />}
            </>
          )}
        </article>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 bg-cream" lang={lang}>
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="font-heading text-2xl md:text-3xl font-bold mb-8 text-center">
            {post.lang === "fr" ? "Questions fréquentes" : "Frequently Asked Questions"}
          </h2>
          <div className="space-y-3">
            {post.faqs.map((faq, i) => (
              <FAQItem key={i} {...faq} />
            ))}
          </div>
        </div>
      </section>

      {/* RELATED POSTS */}
      {related.length > 0 && (
        <section className="py-16">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-8 text-center">
              You Might Also Like
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {related.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="bg-warm-white rounded-lg border border-card-line overflow-hidden transition-colors hover:border-orange group"
                >
                  <div className="relative aspect-[16/9]">
                    <Image
                      src={rp.image}
                      alt={rp.imageAlt ?? rp.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  <div className="p-6">
                    <span className="text-orange-dark text-xs font-semibold uppercase tracking-wide">
                      {rp.category}
                    </span>
                    <h3 className="font-heading text-lg font-bold mt-2 mb-2 text-text">
                      {rp.title}
                    </h3>
                    <p className="text-text-light text-sm">{rp.date}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gradient-to-r from-orange to-red py-16 text-center text-white">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="font-heading text-3xl font-bold mb-4 text-white">
            Quran, Arabic and friends, every Sunday.
          </h2>
          <p className="text-white/90 text-lg mb-8">
            QAF Sunday Camp runs from 11 AM to 3 PM at 900 Dynes Rd for ages 8
            to 15. $190 a month, September to June, month to month.
          </p>
          <Link
            href="/sunday-camp"
            className="inline-block bg-white text-orange-dark px-8 py-4 rounded-lg font-bold text-lg hover:bg-cream transition-all hover:-translate-y-0.5 hover:shadow-lg"
          >
            See Sunday Camp &rarr;
          </Link>
        </div>
      </section>
    </>
  );
}
