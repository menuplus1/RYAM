import AlRiamSite from "../AlRiamSite";
import { buildSiteMetadata } from "../site-metadata";
import { buildOrganizationSchema } from "../site-schema";

export function generateMetadata() {
  return buildSiteMetadata("ar");
}

export default function Home() {
  const organizationSchema = buildOrganizationSchema("ar");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }} />
      <AlRiamSite locale="ar" />
    </>
  );
}
