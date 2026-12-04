import { guidePosts } from "./blog-posts-guides";

export interface BlogFAQ {
  q: string;
  a: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  metaDescription: string;
  image: string;
  date: string;
  /** Last substantial content update, shown as "Updated …" and used for dateModified. */
  updated?: string;
  category: string;
  relatedSlugs: string[];
  faqs: BlogFAQ[];
  /** Shorter <title> for search results (~50 chars); falls back to title. */
  seoTitle?: string;
  /** Content language; defaults to English. */
  lang?: "en" | "fr";
  /** True for designed 1600×900 covers with a headline baked in (shown un-cropped, no overlay). */
  imageHasText?: boolean;
  imageAlt?: string;
  keywords?: string[];
}

const corePosts: BlogPost[] = [
  {
    slug: "weekend-islamic-schools-ottawa",
    seoTitle: "Weekend Islamic Schools & Quran Classes in Ottawa",
    title: "Weekend Islamic Schools & Quran Classes in Ottawa: The 2026/27 List",
    excerpt:
      "Sunday schools at the Ottawa Main Mosque, Saturday Arabic and Quran programs, free school-board Arabic classes, and more: every weekend Islamic program for kids in Ottawa, organized by area.",
    metaDescription:
      "Weekend Islamic schools in Ottawa for 2026/27: Saturday and Sunday Quran, Arabic, and Islamic Studies programs by area, plus free OCDSB and OCSB Arabic classes.",
    image: "/gallery/IMG_3078.jpg",
    date: "October 26, 2026",
    category: "Weekend Programs",
    relatedSlugs: ["quran-classes-for-kids-ottawa", "arabic-classes-for-kids-ottawa", "how-to-choose-weekend-islamic-school", "sunday-activities-for-kids-ottawa"],
    faqs: [
      {
        q: "Are there free Arabic classes for kids in Ottawa?",
        a: "Yes. Both the OCDSB and the OCSB run free International Languages Arabic classes for JK to Grade 8 students on Saturday mornings from 9:30 to 12:00 at schools across Ottawa, with online options too. Ontario residents pay only a small activity or materials fee, and students from any school board can register.",
      },
      {
        q: "What weekend Islamic schools are there in Ottawa?",
        a: "Options include OMA Sunday School and AlFajr School at the Ottawa Main Mosque, Om Al-Qura School, Alnour School in Westboro and Kanata, Dar-Ul-Huda School, the Kanata Muslim Association's Hikmah Saturday School, Masjid Bilal's Quran program in Orléans, and QAF Sunday Camp in Nepean for ages 8 to 15.",
      },
      {
        q: "How much do weekend Islamic schools cost in Ottawa?",
        a: "Fees vary widely. Published 2026/27 fees range from about $100 per year at OMA Sunday School and $240 per year at Alnour School to monthly programs such as QAF Sunday Camp at $190 per month, which includes four hours of Quran, Arabic, STEM, and sports every Sunday. Board-run Arabic classes are free for Ontario residents apart from a small fee.",
      },
      {
        q: "Is there a Sunday Islamic school for kids in Ottawa?",
        a: "Yes. OMA Sunday School runs Sunday mornings and AlFajr School Sunday afternoons at the Ottawa Main Mosque on Northwestern Ave, and QAF Sunday Camp runs every Sunday from 11 AM to 3 PM at 900 Dynes Rd for ages 8 to 15.",
      },
    ],
  },
  {
    slug: "arabic-classes-for-kids-ottawa",
    seoTitle: "Arabic Classes for Kids in Ottawa (2026 Guide)",
    title: "Arabic Classes for Kids in Ottawa: A Parent’s Guide to the Options",
    excerpt:
      "Daily immersion, weekend school, or a tutor? “Arabic classes for kids” can mean very different things. Here is what actually works at each age, what to ask any program, and how families who do not speak Arabic at home can still raise confident Arabic readers.",
    metaDescription:
      "Arabic classes for kids in Ottawa: daily immersion, weekend school, or tutoring? What works at each age, plus QAF Sunday Camp for ages 8–15.",
    image: "/gallery/IMG_1811.jpg",
    date: "October 12, 2026",
    category: "Arabic Language",
    relatedSlugs: ["quran-classes-for-kids-ottawa", "arabic-school-for-kids-what-to-look-for", "arabic-reading-for-kids", "weekend-islamic-schools-ottawa"],
    faqs: [
      {
        q: "Does QAF offer Arabic classes for kids in Ottawa?",
        a: "Yes. Children aged 8 to 15 can join QAF Sunday Camp, which includes a weekly Arabic reading and writing class alongside Quran, math and STEM, and soccer, every Sunday from 11 AM to 3 PM at 900 Dynes Rd. For children aged 2.5 to 5, our partner, Rooted Faith Islamic Academy (rootedfaith.ca), runs a full-day Islamic preschool and JK/SK at the same address with Arabic every day.",
      },
      {
        q: "What is the best age for a child to start learning Arabic?",
        a: "The earlier the better for pronunciation and natural fluency: ages 3 to 6 are a sensitive window for language acquisition, which is why daily immersion works so well for young children. But it is never too late. School-age children are excellent at learning to read and write, and steady weekly classes build real skills over a school year.",
      },
      {
        q: "We don’t speak Arabic at home. Can my child still learn?",
        a: "Yes. Many QAF families do not speak Arabic at home. Sunday Camp is designed for this: juniors start from letters and reading fluency, and seniors move into writing and everyday vocabulary. You do not need to teach Arabic yourself; a few minutes of encouragement and practice at home makes a big difference.",
      },
      {
        q: "How much does a child learn from one Arabic class per week?",
        a: "Honestly: a weekly class builds reading and writing skills steadily over a school year, but conversational fluency needs more exposure than one class can give. Pair a weekly class with ten minutes of reading at home, Arabic songs or stories in the car, and regular Quran listening, and progress speeds up noticeably.",
      },
    ],
  },
  {
    slug: "quran-classes-for-kids-ottawa",
    seoTitle: "Quran Classes for Kids in Ottawa: Weekend Guide",
    title: "Quran Classes & Weekend Islamic School for Kids in Ottawa",
    excerpt:
      "For children in public school during the week, a good weekend program can be the anchor of their Islamic education. Here is what separates a great Sunday or Saturday school from an exhausting one, and how QAF Sunday Camp approaches Quran, Arabic, and community for ages 8 to 15.",
    metaDescription:
      "Quran classes and weekend Islamic school for kids in Ottawa: what to look for, recitation vs. hifz, and QAF Sunday Camp for ages 8–15 at $190/month.",
    image: "/gallery/IMG_3077.jpg",
    date: "October 12, 2026",
    category: "Weekend Programs",
    relatedSlugs: ["arabic-classes-for-kids-ottawa", "weekend-islamic-schools-ottawa", "quran-classes-for-teens-ottawa", "how-to-choose-weekend-islamic-school"],
    faqs: [
      {
        q: "Are there weekend Quran classes for kids in Ottawa?",
        a: "Yes. Many masajid and community centres across Ottawa run Saturday or Sunday programs, and QAF runs Sunday Camp for ages 8 to 15: Quran in small groups by level, Arabic reading and writing, math and STEM, and soccer or indoor play, every Sunday from 11 AM to 3 PM at 900 Dynes Rd.",
      },
      {
        q: "How much does QAF Sunday Camp cost?",
        a: "Sunday Camp is $190 per month for the camp year, September 2026 to June 2027. It is a simple month-to-month subscription with no long-term commitment, and it covers all four hours every Sunday.",
      },
      {
        q: "Does my child need to read Arabic already to join Quran classes?",
        a: "No. At Sunday Camp, Quran groups are split by level, so a child who is still learning letters and a child who reads fluently each work at the right pace. Juniors also have an Arabic class focused on letters and reading fluency.",
      },
      {
        q: "What is the difference between Quran recitation classes and hifz?",
        a: "Recitation classes focus on reading the Quran correctly and fluently, often with tajweed, and usually include memorizing shorter surahs. Hifz programs aim to memorize the whole Quran and demand daily, intensive review. Most children in a weekend program are building recitation and steady memorization, which is the right foundation for hifz later if the family chooses it.",
      },
    ],
  },
];

// Newest long-form guides first, so the blog index features the latest.
export const posts: BlogPost[] = [...guidePosts, ...corePosts];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getRelatedPosts(slugs: string[]): BlogPost[] {
  return slugs.map((s) => posts.find((p) => p.slug === s)).filter(Boolean) as BlogPost[];
}
