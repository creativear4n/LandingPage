import { useLoaderData } from "react-router";
import { createRouteMeta } from "../utils/route-meta";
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
    return createRouteMeta({
        title:
            "Tentang AR4N Group | Jasa Arsitektur, Interior & Konstruksi Cirebon",
        description:
            "Kenali AR4N Group, perusahaan jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan PBG dan SLF di Cirebon.",
        path: "/about",
        image: "/assets/thumbnail1.png",
    });
}

export default function AboutRoute() {
    const initialData = useLoaderData<typeof loader>();

    return <About initialData={initialData} />;
}