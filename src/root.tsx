import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import IntroAnimation from "./components/IntroAnimation";
import type { ReactNode } from "react";

import {
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
} from "react-router";

import { LanguageProvider } from "./contexts/LanguageContext";

import "./styles/app.css";

const GTM_SCRIPT = `
(function(w,d,s,l,i){
    w[l]=w[l]||[];
    w[l].push({
        'gtm.start': new Date().getTime(),
        event:'gtm.js'
    });

    var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),
        dl=l!='dataLayer'?'&l='+l:'';

    j.async=true;
    j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;

    f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-WKVKF9NF');
`;

const ORGANIZATION_SCHEMA = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://ar4n.com/#organization",
    name: "AR4N Group",
    url: "https://ar4n.com/",
    logo: "https://ar4n.com/assets/smallLogo.png",
    image: "https://ar4n.com/assets/thumbnail1.png",

    address: {
        "@type": "PostalAddress",
        streetAddress:
            "Perumahan Taman Kota Ciperna, Blok M2 16 C",
        addressLocality:
            "Ciperna, Kecamatan Talun, Kabupaten Cirebon",
        addressRegion: "Jawa Barat",
        postalCode: "45171",
        addressCountry: "ID",
    },

    telephone: [
        "+6281224105621",
        "+6285220469776",
    ],

    sameAs: [
        "https://www.instagram.com/ar4n.group/",
    ],
};

export function meta() {
    return [
        {
            title: "AR4N Group | Jasa Arsitek, Interior & Design Build Cirebon",
        },
        {
            name: "description",
            content:
                "AR4N Group melayani jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan pengurusan PBG dan SLF di Cirebon.",
        },
        {
            name: "robots",
            content: "index,follow",
        },
        {
            name: "theme-color",
            content: "#1c1c1a",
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
            content:
                "AR4N Group | Jasa Arsitek, Interior & Design Build Cirebon",
        },
        {
            property: "og:description",
            content:
                "AR4N Group melayani jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan pengurusan PBG dan SLF di Cirebon.",
        },
        {
            property: "og:image",
            content: "https://ar4n.com/assets/thumbnail1.png",
        },
        {
            property: "og:image:secure_url",
            content: "https://ar4n.com/assets/thumbnail1.png",
        },
        {
            property: "og:image:alt",
            content:
                "AR4N Group - Jasa Arsitektur, Design Build, dan Konstruksi",
        },
        {
            property: "og:locale",
            content: "id_ID",
        },
        {
            name: "twitter:card",
            content: "summary_large_image",
        },
        {
            name: "twitter:title",
            content:
                "AR4N Group | Jasa Arsitek, Interior & Design Build Cirebon",
        },
        {
            name: "twitter:description",
            content:
                "AR4N Group melayani jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan pengurusan PBG dan SLF di Cirebon.",
        },
        {
            name: "twitter:image",
            content: "https://ar4n.com/assets/thumbnail1.png",
        },
    ];
}

export function Layout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <html lang="id">
            <head>
                <meta charSet="UTF-8" />

                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1.0, viewport-fit=cover"
                />

                <Meta />
                <Links />

                <link
                    rel="preconnect"
                    href="https://fonts.googleapis.com"
                />

                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />

                <link
                    rel="icon"
                    type="image/png"
                    sizes="95x95"
                    href="/assets/smallLogo.png"
                />

                <link
                    rel="apple-touch-icon"
                    href="/assets/smallLogo.png"
                />

                <link
                    href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Poppins:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />

                <script
                    dangerouslySetInnerHTML={{
                        __html: GTM_SCRIPT,
                    }}
                />

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(
                            ORGANIZATION_SCHEMA
                        ),
                    }}
                />
            </head>

            <body>
                <noscript>
                    <iframe
                        src="https://www.googletagmanager.com/ns.html?id=GTM-WKVKF9NF"
                        height="0"
                        width="0"
                        style={{
                            display: "none",
                            visibility: "hidden",
                        }}
                    />
                </noscript>

                {children}

                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

const INTRO_SESSION_KEY = "ar4n_intro_played";

export default function Root() {
    const location = useLocation();
    const [initialPath] = useState(location.pathname);
    const [showIntro, setShowIntro] = useState(false);

    useEffect(() => {
        if (initialPath !== "/") return;

        if (sessionStorage.getItem(INTRO_SESSION_KEY) === "1") return;

        sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        setShowIntro(true);
    }, [initialPath]);

    return (
        <LanguageProvider>
            {showIntro && (
                <IntroAnimation
                    onComplete={() => setShowIntro(false)}
                />
            )}
            <Outlet />
        </LanguageProvider>
    );
}