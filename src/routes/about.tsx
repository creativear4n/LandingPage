import { useLoaderData } from "react-router";
import About from "../pages/About";
import {
    getAboutUs,
    getTestimonials,
} from "../services/api";

export async function loader() {
    const [aboutUs, testimonials] = await Promise.all([
        getAboutUs(),
        getTestimonials(),
    ]);

    return {
        aboutUs,
        testimonials,
    };
}

export function meta() {
    const title =
        "Tentang AR4N Group | Jasa Arsitektur, Interior & Konstruksi Cirebon";

    const description =
        "Kenali AR4N Group, perusahaan jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan PBG dan SLF di Cirebon.";

    return [
        { title },
        { name: "description", content: description },
        {
            tagName: "link",
            rel: "canonical",
            href: "https://ar4n.com/about",
        },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: "https://ar4n.com/about" },
    ];
}

export default function AboutRoute() {
    const initialData = useLoaderData<typeof loader>();

    return <About initialData={initialData} />;
}