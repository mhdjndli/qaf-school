import type { Metadata } from "next";
import InquiryForm from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Submit an Inquiry",
  description:
    "Start your child's journey at QAF School, Ottawa's Islamic preschool (ages 2.5–4) and JK & SK kindergarten. Tell us about your family and we'll reach out to schedule a tour.",
  alternates: { canonical: "/inquiry" },
};

export default async function InquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { program } = await searchParams;
  return (
    <>
      {/* HERO */}
      <section className="bg-gradient-to-br from-cream via-[#FFF3E6] to-[#FDEBD0] py-16 md:py-20 text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-5 text-text">
            Submit an Inquiry
          </h1>
          <p className="text-text-light text-lg max-w-2xl mx-auto leading-relaxed">
            Tell us a little about your family and your child, and choose
            the program you&rsquo;re interested in: our preschool (ages
            2.5&ndash;4, spaces available now) or JK and SK (ages 4&ndash;5).
            Our admissions team will reach out to schedule a tour.
          </p>
        </div>
      </section>

      {/* FORM */}
      <section className="py-16">
        <div className="max-w-2xl mx-auto px-6">
          <InquiryForm defaultProgram={typeof program === "string" ? program : undefined} />
        </div>
      </section>
    </>
  );
}
