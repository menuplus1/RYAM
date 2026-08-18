import AlRiamSite from "../../AlRiamSite";
import { buildSiteMetadata } from "../../site-metadata";
import { buildOrganizationSchema } from "../../site-schema";

export function generateMetadata() {
  return buildSiteMetadata("en");
}

export default function EnglishHome() {
  const organizationSchema = buildOrganizationSchema("en");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }} />
      <AlRiamSite locale="en" />
    </>
  );
}
