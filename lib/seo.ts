import { portfolioData } from "@/data/portfolio";
import { projectsData } from "@/data/projects";

export const SITE_CONFIG = {
  baseUrl: "https://sombit.itztec.com",
  siteName: "The Story of Sombit",
  blogSiteName: "The Chronicles of Sombit",
  authorName: "Sombit Biswas",
  authorJobTitle: "Full-Stack Web Developer & Programming Instructor",
  organizationName: "ItzTec",
  organizationUrl: "https://itztec.com",
  defaultImage: "https://sombit.itztec.com/images/sombit.png",
  locale: "en_US",
  language: "en",
  realSameAs: [
    "https://github.com/SombitBiswas25",
    "https://www.linkedin.com/in/sombit-biswas-07a6642b4/",
    "https://itztec.com",
  ],
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "",
  bingSiteVerification:
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || "",
  ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() || "",
};

export function isPlaceholderValue(value?: string | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return trimmed === "" || (trimmed.startsWith("[") && trimmed.endsWith("]"));
}

export function absoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return SITE_CONFIG.baseUrl;
  if (
    pathOrUrl.startsWith("https://") ||
    pathOrUrl.startsWith("http://")
  ) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_CONFIG.baseUrl}${cleanPath}`;
}

export function buildPersonSchema() {
  const skills = portfolioData.skills.flatMap((cat) =>
    cat.items.map((item) => item.name)
  );

  return {
    "@type": "Person",
    "@id": `${SITE_CONFIG.baseUrl}/#person`,
    name: SITE_CONFIG.authorName,
    url: `${SITE_CONFIG.baseUrl}/`,
    image: SITE_CONFIG.defaultImage,
    jobTitle: SITE_CONFIG.authorJobTitle,
    description: portfolioData.author.introduction,
    worksFor: {
      "@type": "Organization",
      name: SITE_CONFIG.organizationName,
      url: SITE_CONFIG.organizationUrl,
    },
    knowsAbout: skills,
    sameAs: SITE_CONFIG.realSameAs,
  };
}

export function buildWebSiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_CONFIG.baseUrl}/#website`,
    url: `${SITE_CONFIG.baseUrl}/`,
    name: SITE_CONFIG.siteName,
    description:
      "Interactive antique book portfolio and technical journal of Sombit Biswas — Full-Stack Web Developer, Freelancer, and Programming Instructor.",
    inLanguage: SITE_CONFIG.language,
    publisher: { "@id": `${SITE_CONFIG.baseUrl}/#person` },
  };
}

export function buildProfilePageSchema(url: string, description: string) {
  return {
    "@type": "ProfilePage",
    "@id": `${url}#profilepage`,
    url,
    name: `${SITE_CONFIG.authorName} — ${SITE_CONFIG.siteName}`,
    description,
    inLanguage: SITE_CONFIG.language,
    isPartOf: { "@id": `${SITE_CONFIG.baseUrl}/#website` },
    mainEntity: { "@id": `${SITE_CONFIG.baseUrl}/#person` },
  };
}

export function buildProjectsItemListSchema() {
  return {
    "@type": "ItemList",
    "@id": `${SITE_CONFIG.baseUrl}/journey/projects#projects`,
    name: "Works and Creations by Sombit Biswas",
    itemListElement: projectsData.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: project.title,
        description: project.description,
        creator: { "@id": `${SITE_CONFIG.baseUrl}/#person` },
        ...(project.liveUrl ? { url: project.liveUrl } : {}),
      },
    })),
  };
}

export interface BreadcrumbCrumb {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbCrumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
