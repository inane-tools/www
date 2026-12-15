import { site } from "~/data/site"

/**
 * Every page's search and share metadata from one place: title, description,
 * robots, Open Graph and the Twitter card, all pointing at the page's own share
 * image (public/og/*.jpg, 1200 × 630, built by scripts/build-og.mjs).
 */
export function pageMeta({
  title,
  description,
  path,
  image,
  imageAlt,
  index = true,
}: {
  title: string
  description: string
  /** The page's path, e.g. "/" or "/cherry". */
  path: string
  /** The share image's path under public/, e.g. "/og/cherry.jpg". */
  image: string
  imageAlt: string
  index?: boolean
}) {
  const url = `${site.url}${path}`
  const imageUrl = `${site.url}${image}`
  return [
    { title },
    { name: "description", content: description },
    {
      name: "robots",
      content: index
        ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        : "noindex, follow",
    },
    { name: "author", content: site.maker.name },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: "en_US" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: imageUrl },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@inanetools" },
    { name: "twitter:creator", content: "@inanetools" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:image:alt", content: imageAlt },
  ]
}

/**
 * A page's favicon links: the blossom, or a page's own icon (built by
 * scripts/build-icons.mjs) for the app pages and Spin to lose.
 */
export function favicons(page?: "cherry" | "fuji" | "spin-to-lose") {
  if (page)
    return [
      {
        rel: "icon",
        type: "image/png",
        sizes: "64x64",
        href: `/icons/favicon-${page}.png`,
      },
    ]
  return [
    { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
    { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
  ]
}

/** The canonical link for a path; "/" is the site root with its slash. */
export function canonical(path: string) {
  return { rel: "canonical", href: `${site.url}${path}` }
}

/**
 * Structured data shared by every page: the organization (with its logo and
 * profiles) and the website. Pages add their own items to the graph.
 */
export function baseGraph() {
  return [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      alternateName: site.domain,
      url: `${site.url}/`,
      logo: {
        "@type": "ImageObject",
        url: `${site.url}/logo.png`,
        width: 512,
        height: 512,
      },
      sameAs: [
        site.maker.href,
        site.maker.x,
        site.maker.youtube,
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      alternateName: site.domain,
      url: `${site.url}/`,
      inLanguage: "en",
      publisher: { "@id": `${site.url}/#organization` },
    },
  ]
}

export function jsonLd(graph: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
}
