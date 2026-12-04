import MainLayout from "../components/layout/MainLayout";
import { createRouteMeta } from "../utils/route-meta";

export function meta() {
    return createRouteMeta({
        title: "404 | Halaman Tidak Ditemukan - AR4N Group",
        description:
            "Halaman yang Anda cari tidak ditemukan di website AR4N Group.",
        path: "/404",
        robots: "noindex,follow",
    });
}

export default function NotFoundRoute() {
    return (
        <MainLayout page="about">
            <main className="page-width section-pad">
                <h1>404</h1>
                <p>Halaman tidak ditemukan.</p>
            </main>
        </MainLayout>
    );
}