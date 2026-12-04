import MainLayout from "../layout/MainLayout";

export default function NotFoundPage() {
    return (
        <MainLayout page="about">
            <main className="page-width section-pad">
                <h1>404</h1>
                <p>
                    Halaman yang Anda cari tidak ditemukan.
                </p>
            </main>
        </MainLayout>
    );
}