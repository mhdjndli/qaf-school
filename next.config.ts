import type { NextConfig } from "next";

const ROOTED_FAITH = "https://rootedfaith.ca";

const EARLY_YEARS_PAGES: [string, string][] = [
  ["/program", "/program"],
  ["/parents", "/parents"],
  ["/islamic-preschool-ottawa", "/islamic-preschool-ottawa"],
  ["/islamic-kindergarten-ottawa", "/islamic-kindergarten-ottawa"],
  ["/arabic-kindergarten-ottawa", "/arabic-kindergarten-ottawa"],
];

const RENAMED_POSTS: Record<string, string> = {
  "why-choose-qaf-islamic-school-ottawa": "why-choose-rooted-faith-islamic-academy",
  "what-a-day-looks-like-at-qaf": "a-day-at-rooted-faith",
};

// Early-years posts now published on rootedfaith.ca.
const MOVED_POSTS = [
  "islamic-school-nepean",
  "islamic-school-barrhaven",
  "islamic-school-riverside-south",
  "islamic-school-kanata",
  "islamic-school-orleans",
  "islamic-school-south-keys",
  "islamic-school-gloucester",
  "islamic-school-centretown-westboro",
  "islamic-school-gatineau",
  "newcomer-guide-ottawa-schools",
  "arab-families-ottawa-school-guide",
  "is-islamic-school-worth-it",
  "questions-to-ask-islamic-school-tour",
  "choosing-islamic-kindergarten-checklist",
  "private-kindergarten-ottawa",
  "small-class-size-benefits",
  "play-based-vs-academic-kindergarten",
  "full-day-vs-half-day-kindergarten",
  "islamic-school-vs-public-school-ontario",
  "montessori-vs-reggio-vs-waldorf",
  "ottawa-school-boards-compared",
  "french-immersion-vs-english-ottawa",
  "islamic-schools-near-me-ottawa",
  "junior-kindergarten-ottawa-guide",
  "why-choose-qaf-islamic-school-ottawa",
  "islamic-schools-in-ottawa-guide",
  "muslim-daycare-ottawa-guide",
  "kindergarten-tax-deductions-ontario",
  "december-birthday-jk-ontario",
  "switching-schools-mid-year-ontario",
  "islamic-school-admissions-timeline",
  "visit-islamic-school-what-to-expect",
  "jk-readiness-checklist",
  "ottawa-child-care-subsidy-guide",
  "ottawa-islamic-school-fees-explained",
  "first-week-of-jk-tips",
  "kindergarten-separation-anxiety",
  "kindergarten-supply-list",
  "kids-winter-clothing-school-ottawa",
  "daycare-vs-preschool-vs-kindergarten-ontario",
  "bilingual-arabic-english-kindergarten",
  "arabic-immersion-kindergarten",
  "why-early-arabic-immersion-matters",
  "kindergarten-report-card-ontario",
  "ontario-kindergarten-program-explained",
  "preparing-your-child-for-grade-1",
  "building-islamic-identity-in-early-years",
  "classdojo-parent-guide",
  "ecole-islamique-ottawa",
  "montessori-meets-islamic-values",
  "islamic-montessori-school-ottawa",
  "what-a-day-looks-like-at-qaf",
];

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.qafschool.com" }],
        destination: "https://qafschool.com/:path*",
        permanent: true,
      },
      // The preschool and kindergarten moved to our partner, Rooted Faith
      // Islamic Academy, along with their pages and early-years blog posts.
      ...EARLY_YEARS_PAGES.map(([source, destination]) => ({
        source,
        destination: `${ROOTED_FAITH}${destination}`,
        permanent: true,
      })),
      ...MOVED_POSTS.map((slug) => ({
        source: `/blog/${slug}`,
        destination: `${ROOTED_FAITH}/blog/${RENAMED_POSTS[slug] ?? slug}`,
        permanent: true,
      })),
    ];
  },
  experimental: {
    serverActions: {
      // Admin uploads (signed handbooks, invoices) go through server actions.
      bodySizeLimit: "16mb",
      allowedOrigins: [
        "qafschool.com",
        "www.qafschool.com",
        "*.up.railway.app",
      ],
    },
  },
};

export default nextConfig;
