import type { MetaDescriptor } from "react-router";

const SITE_URL = "https://ar4n.com";
const DEFAULT_IMAGE = "/assets/thumbnail1.png";

type RouteSeoInput = {
    title: string;
    description: string;
    path: string;
    image?: string;
    imageAlt?: string;
    robots?: "index,follow" | "noindex,follow";
};

export function getAbsoluteSeoUrl(path: string): string {
    const url = new URL(path, SITE_URL);

    url.search = "";
    url.hash = "";

    if (url.pathname !== "/") {
        url.pathname = url.pathname.replace(/\/+$/, "");
    }

    return url.toString();
}

export function createRouteMeta({
    title,
    description,
    path,
    image = DEFAULT_IMAGE,
    imageAlt = "AR4N Group - Architecture, Interior & Design Build",
    robots = "index,follow",
}: RouteSeoInput): MetaDescriptor[] {
    const canonical = getAbsoluteSeoUrl(path);
    const imageUrl = new URL(image, SITE_URL).toString();

    return [
        { title },
        {
            name: "description",
            content: description,
        },
        {
            name: "robots",
            content: robots,
        },
        {
            tagName: "link",
            rel: "canonical",
            href: canonical,
        },
        {
            property: "og:type",
            content: "website",
        },
        {
            property: "og:site_name",
            content: "AR4N Group",
        },
        {
            property: "og:title",
            content: title,
        },
        {
            property: "og:description",
            content: description,
        },
        {
            property: "og:url",
            content: canonical,
        },
        {
            property: "og:image",
            content: imageUrl,
        },
        {
            property: "og:image:secure_url",
            content: imageUrl,
        },
        {
            property: "og:image:alt",
            content: imageAlt,
        },
        {
            name: "twitter:card",
            content: "summary_large_image",
        },
        {
            name: "twitter:title",
            content: title,
        },
        {
            name: "twitter:description",
            content: description,
        },
        {
            name: "twitter:image",
            content: imageUrl,
        },
        {
            name: "twitter:image:alt",
            content: imageAlt,
        },
    ];
}

export function createBreadcrumbSchema(
    items: Array<{ name: string; path: string }>
) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: getAbsoluteSeoUrl(item.path),
        })),
    };
}