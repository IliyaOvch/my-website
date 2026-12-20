import { site } from "@/config/site";

/** Structured data for the business. Only facts from site config: nothing invented. */
export function ProfessionalServiceJsonLd() {
  const sameAs = Object.values(site.social).filter(Boolean);
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    description: site.description,
    url: site.url,
    email: site.email,
    logo: `${site.url.replace(/\/$/, "")}/icon.svg`,
    image: `${site.url.replace(/\/$/, "")}/opengraph-image`,
    serviceType: "Web design and development",
    ...(sameAs.length ? { sameAs } : {}),
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
