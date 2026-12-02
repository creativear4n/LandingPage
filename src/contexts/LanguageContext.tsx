import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type Language = "en" | "id";

const STORAGE_KEY = "ar4n-language";

const messages = {
    en: {
        // Navigation and accessibility
        home: "Home",
        about: "About",
        portfolio: "Portfolio",
        products: "Our Products",
        design: "Design",
        buildings: "Buildings",
        pbgSlf: "PBG & SLF",
        openMenu: "Open navigation",
        closeMenu: "Close navigation",
        navigation: "Main navigation",
        language: "Select language",
        brandHome: "AR4N Group - Home",

        // Home
        homeHeroEyebrow: "Architecture, interior design & design-build services in Cirebon",
        contact: "Contact",
        scrollToExplore: "Scroll to explore",
        loadingContent: "Loading content...",
        contentLoadError: "Content could not be loaded",
        tryAgain: "Try again",
        homeLoadError: "Unable to load homepage content. Please try again.",
        aboutKicker: "01 / About us",
        aboutFallbackTitle: "Trusted Design & Building Services in Cirebon",
        aboutFallbackDescription: "AR4N Group is an experienced, trusted, and professional design and building services company in Cirebon since 2018.",
        trustedByManyClients: "Trusted by Many Clients",
        projectsCompleted: "Projects completed",
        yearsExperience: "Years of experience",
        clientSatisfaction: "Client satisfaction",
        selectedWorkKicker: "02 / Selected work",
        ourProjects: "Our Projects",
        viewAllWork: "View all work",
        uncategorized: "Uncategorized",
        noFeaturedProjects: "No featured projects available.",
        studio: "The Studio",
        studioHeadline: "Thoughtful spaces, beautifully built.",
        studioDescription: "We believe great spaces are created through a balance of function, character, and detail.",
        discoverOurApproach: "Discover our approach",
        projectDocumentationKicker: "04 / Project documentation",
        projectGallery: "Project Gallery",
        photos: "PHOTOS",
        noProjectsToDisplay: "No projects available to display.",
        showLess: "Show Less",
        viewMoreProjects: "View More Projects",
        viewProject: "View project",
        officeImageAlt: "Modern office with warm wood details",

        // About
        aboutHeroAlt: "AR4N Group - About Us",
        aboutHeading: "ABOUT US",
        aboutProfileAlt: "AR4N Group Profile",
        profile: "Profile",
        aboutFallback: "AR4N Group profile information will be updated soon.",
        aboutLoadError: "Unable to load About Us information. Please try again.",
        loadingAbout: "Loading AR4N Group information...",
        philosophyEyebrow: "OUR PHILOSOPHY",
        philosophyTitle: "Principles That Guide Us",
        philosophyIntro: "The values and principles behind every step taken by AR4N Group.",
        philosophyName: "AR4N Group Philosophy",
        philosophySubtitle: "Values, Principles, and Perspectives in Every Project.",
        teamHeading: "OUR TEAM",
        teamSubtitle: "The People Behind AR4N Group",
        previousMember: "Previous team member",
        nextMember: "Next team member",
        viewMemberProfile: "View profile",
        memberProfile: "Team Profile",
        closeProfile: "Close profile",
        certification: "Certifications",
        memberAbout: "About",

        // Products: general UI
        productsNotFound: "The requested product page could not be found.",
        loadingProducts: "Loading product information...",
        productsLoadError: "Unable to load product information. Please try again.",
        projectsIntro: "Here are some of the projects we have completed.",
        previousProject: "Previous project",
        nextProject: "Next project",
        companyNameUnavailable: "Company name unavailable",
        noProjectsCategory: "No projects available in this category.",
        exploreProjects: "EXPLORE PROJECTS",
        priceListFallback: "PRICE LIST",
        servicePackagesFallback: "Service Packages",
        noPriceList: "No price list available in this category.",
        orderPackage: "ORDER PACKAGE",
        contactUs: "Contact us",
        ourServices: "OUR SERVICES",
        scopeOfServices: "OUR SCOPE OF SERVICES",
        whyChooseUs: "WHY CHOOSE AR4N GROUP",
        productRetry: "Try again",

        // Product inquiry form
        packageInquiryLabel: "AR4N GROUP · PACKAGE INQUIRY",
        packageInquiryTitle: "Package Consultation Form",
        packageInquiryDescription: "Complete the following information so our team can assist with your project requirements.",
        selectedPackage: "Selected package",
        fullName: "Full name",
        namePlaceholder: "Enter your full name",
        fullAddress: "Project address",
        addressPlaceholder: "Enter the project location address",
        landArea: "Land area (m²)",
        buildingArea: "Building area (m²)",
        areaPlaceholder: "Example: 120",
        phoneWhatsapp: "Phone number / WhatsApp",
        phonePlaceholder: "Example: 081234567890",
        cancel: "Cancel",
        continueWhatsapp: "Continue to WhatsApp",
        whatsappNote: "This information will be sent to AR4N Group's WhatsApp for package consultation.",
        closeForm: "Close form",
        whatsappGreeting: "Hello AR4N Group, my name is",
        whatsappAddress: "My address is",
        whatsappPackage: "I would like to inquire about the package",
        whatsappLandArea: "Land area",
        whatsappBuildingArea: "Building area",
        whatsappPhone: "My phone number is",
        whatsappClosing: "Please provide further information. Thank you.",

        // Projects
        loadingProjects: "Loading projects...",
        projectsErrorTitle: "Unable to load projects",
        projectsLoadError: "Project information could not be loaded. Please try again.",
        categoryNotFound: "Project category not found.",
        portfolioLabel: "OUR PORTFOLIO",
        completedProjects: "Projects",
        searchProjectPlaceholder: "Search project name...",
        searchProjectLabel: "Search projects by name",
        clearSearch: "Clear search",
        searchResults: "Search results",
        noSearchResults: "No project found with the name",
        clearSearchAction: "Clear search",
        noProjectsAvailable: "No projects available in this category.",
        buildingAreaLabel: "Building area covered by PBG/SLF:",
        loadingProjectDetail: "Loading project details...",
        closePopup: "Close popup",
        projectNotFound: "Project not found",
        projectDataUnavailable: "Project data is unavailable.",
        backToProjects: "Back to Projects",
        closeProjectDetail: "Close project details",
        companyProjectInfo: "COMPANY / PROJECT INFORMATION",
        projectDetailLabel: "PROJECT DETAIL",
        enlargeMainPhoto: "Enlarge main photo",
        imageUnavailable: "Image not available",
        selectedProject: "SELECTED PROJECT",
        projectDocumentation: "PROJECT DOCUMENTATION",
        enlargePhoto: "Enlarge photo",
        galleryNoAdditionalPhotos: "No additional gallery photos are available.",
        previewProjectPhoto: "Project photo preview",
        closePhotoPreview: "Close photo preview",
        previousPhoto: "Previous photo",
        nextPhoto: "Next photo",
    },
    id: {
        // Navigasi dan aksesibilitas
        home: "Beranda",
        about: "Tentang Kami",
        portfolio: "Portofolio",
        products: "Layanan Kami",
        design: "Desain",
        buildings: "Konstruksi",
        pbgSlf: "PBG & SLF",
        openMenu: "Buka navigasi",
        closeMenu: "Tutup navigasi",
        navigation: "Navigasi utama",
        language: "Pilih bahasa",
        brandHome: "AR4N Group - Beranda",

        // Beranda
        homeHeroEyebrow: "Jasa arsitektur, desain interior & design build Cirebon",
        contact: "Hubungi Kami",
        scrollToExplore: "Gulir untuk menjelajah",
        loadingContent: "Memuat konten...",
        contentLoadError: "Konten belum dapat dimuat",
        tryAgain: "Coba lagi",
        homeLoadError: "Konten halaman utama gagal dimuat. Silakan coba lagi.",
        aboutKicker: "01 / Tentang kami",
        aboutFallbackTitle: "Layanan Desain & Konstruksi Terpercaya di Cirebon",
        aboutFallbackDescription: "AR4N Group adalah perusahaan jasa desain dan konstruksi di Cirebon yang berpengalaman, terpercaya, dan profesional sejak tahun 2018.",
        trustedByManyClients: "Dipercaya Banyak Klien",
        projectsCompleted: "Proyek selesai",
        yearsExperience: "Tahun pengalaman",
        clientSatisfaction: "Kepuasan klien",
        selectedWorkKicker: "02 / Karya pilihan",
        ourProjects: "Proyek Kami",
        viewAllWork: "Lihat semua proyek",
        uncategorized: "Tanpa kategori",
        noFeaturedProjects: "Belum ada proyek pilihan untuk ditampilkan.",
        studio: "Studio Kami",
        studioHeadline: "Ruang yang dirancang dengan cermat, dibangun dengan indah.",
        studioDescription: "Kami percaya bahwa ruang yang baik lahir dari keseimbangan antara fungsi, karakter, dan detail.",
        discoverOurApproach: "Kenali pendekatan kami",
        projectDocumentationKicker: "04 / Dokumentasi proyek",
        projectGallery: "Galeri Proyek",
        photos: "FOTO",
        noProjectsToDisplay: "Belum ada proyek untuk ditampilkan.",
        showLess: "Tampilkan lebih sedikit",
        viewMoreProjects: "Lihat lebih banyak proyek",
        viewProject: "Lihat proyek",
        officeImageAlt: "Interior kantor modern dengan detail kayu hangat",

        // Tentang
        aboutHeroAlt: "AR4N Group - Tentang Kami",
        aboutHeading: "TENTANG KAMI",
        aboutProfileAlt: "Profil AR4N Group",
        profile: "Profil",
        aboutFallback: "Informasi profil AR4N Group akan segera diperbarui.",
        aboutLoadError: "Informasi Tentang Kami belum dapat dimuat. Silakan coba lagi.",
        loadingAbout: "Memuat informasi AR4N Group...",
        philosophyEyebrow: "FILOSOFI KAMI",
        philosophyTitle: "Prinsip yang Membimbing Kami",
        philosophyIntro: "Nilai dan prinsip yang menjadi landasan setiap langkah AR4N Group.",
        philosophyName: "Filosofi AR4N Group",
        philosophySubtitle: "Nilai, Prinsip, dan Cara Pandang dalam Setiap Pekerjaan.",
        teamHeading: "TIM KAMI",
        teamSubtitle: "Orang-Orang di Balik AR4N Group",
        previousMember: "Anggota sebelumnya",
        nextMember: "Anggota berikutnya",
        viewMemberProfile: "Lihat profil",
        memberProfile: "Profil Tim",
        closeProfile: "Tutup profil",
        certification: "Sertifikasi",
        memberAbout: "Tentang",

        // Produk: antarmuka umum
        productsNotFound: "Halaman layanan yang diminta tidak ditemukan.",
        loadingProducts: "Memuat informasi layanan...",
        productsLoadError: "Informasi layanan belum dapat dimuat. Silakan coba lagi.",
        projectsIntro: "Berikut adalah beberapa proyek yang sudah kami selesaikan.",
        previousProject: "Proyek sebelumnya",
        nextProject: "Proyek berikutnya",
        companyNameUnavailable: "Nama perusahaan belum tersedia",
        noProjectsCategory: "Belum ada proyek untuk kategori ini.",
        exploreProjects: "JELAJAHI PROYEK",
        priceListFallback: "DAFTAR HARGA",
        servicePackagesFallback: "Paket Jasa",
        noPriceList: "Belum ada daftar harga untuk kategori ini.",
        orderPackage: "PESAN PAKET",
        contactUs: "Hubungi kami",
        ourServices: "LAYANAN KAMI",
        scopeOfServices: "LINGKUP LAYANAN KAMI",
        whyChooseUs: "MENGAPA MEMILIH AR4N GROUP",
        productRetry: "Coba lagi",

        // Formulir konsultasi paket
        packageInquiryLabel: "AR4N GROUP · KONSULTASI PAKET",
        packageInquiryTitle: "Form Konsultasi Paket",
        packageInquiryDescription: "Lengkapi informasi berikut agar tim kami dapat membantu kebutuhan proyek Anda.",
        selectedPackage: "Paket yang dipilih",
        fullName: "Nama lengkap",
        namePlaceholder: "Masukkan nama lengkap",
        fullAddress: "Alamat lengkap",
        addressPlaceholder: "Masukkan alamat lokasi proyek",
        landArea: "Luas tanah (m²)",
        buildingArea: "Luas bangunan (m²)",
        areaPlaceholder: "Contoh: 120",
        phoneWhatsapp: "Nomor telepon / WhatsApp",
        phonePlaceholder: "Contoh: 081234567890",
        cancel: "Batal",
        continueWhatsapp: "Lanjut ke WhatsApp",
        whatsappNote: "Informasi ini akan dikirim ke WhatsApp AR4N Group untuk keperluan konsultasi paket.",
        closeForm: "Tutup formulir",
        whatsappGreeting: "Halo AR4N Group, nama saya",
        whatsappAddress: "Alamat saya",
        whatsappPackage: "Saya ingin mendapatkan informasi lebih lanjut tentang paket",
        whatsappLandArea: "Luas tanah",
        whatsappBuildingArea: "Luas bangunan",
        whatsappPhone: "Nomor telepon saya",
        whatsappClosing: "Mohon informasi lebih lanjut. Terima kasih.",

        // Proyek
        loadingProjects: "Memuat proyek...",
        projectsErrorTitle: "Proyek belum dapat dimuat",
        projectsLoadError: "Informasi proyek belum dapat dimuat. Silakan coba lagi.",
        categoryNotFound: "Kategori proyek tidak ditemukan.",
        portfolioLabel: "PORTOFOLIO KAMI",
        completedProjects: "Proyek",
        searchProjectPlaceholder: "Cari nama proyek...",
        searchProjectLabel: "Cari proyek berdasarkan nama",
        clearSearch: "Hapus pencarian",
        searchResults: "Hasil pencarian",
        noSearchResults: "Tidak ditemukan proyek dengan nama",
        clearSearchAction: "Hapus pencarian",
        noProjectsAvailable: "Belum ada proyek pada kategori ini.",
        buildingAreaLabel: "Luas bangunan yang dibuat PBG/SLF:",
        loadingProjectDetail: "Memuat detail proyek...",
        closePopup: "Tutup popup",
        projectNotFound: "Proyek tidak ditemukan",
        projectDataUnavailable: "Data proyek tidak tersedia.",
        backToProjects: "Kembali ke Proyek",
        closeProjectDetail: "Tutup detail proyek",
        companyProjectInfo: "INFORMASI PERUSAHAAN / PROYEK",
        projectDetailLabel: "DETAIL PROYEK",
        enlargeMainPhoto: "Perbesar foto utama",
        imageUnavailable: "Gambar tidak tersedia",
        selectedProject: "PROYEK PILIHAN",
        projectDocumentation: "DOKUMENTASI PROYEK",
        enlargePhoto: "Perbesar foto",
        galleryNoAdditionalPhotos: "Foto galeri tambahan belum tersedia.",
        previewProjectPhoto: "Pratinjau foto proyek",
        closePhotoPreview: "Tutup pratinjau foto",
        previousPhoto: "Foto sebelumnya",
        nextPhoto: "Foto berikutnya",
    },
} as const;

export type TranslationKey = keyof typeof messages.en;

interface LanguageContextValue {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: TranslationKey) => string;
}

const LanguageContext =
    createContext<LanguageContextValue | null>(null);


export function LanguageProvider({
    children,
}: {
    children: ReactNode;
}) {
    // Bahasa awal selalu konsisten untuk SSR dan hydration.
    const [language, setLanguage] = useState<Language>("id");

    const [languageRestored, setLanguageRestored] =
        useState(false);

    // Pulihkan preferensi bahasa setelah komponen dipasang.
    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(STORAGE_KEY);

            if (saved === "en" || saved === "id") {
                setLanguage(saved);
            }
        } catch {
            // Gunakan bahasa default jika storage tidak tersedia.
        }

        setLanguageRestored(true);
    }, []);

    // Sinkronisasi bahasa dan penyimpanan browser.
    useEffect(() => {
        document.documentElement.lang = language;

        if (!languageRestored) return;

        try {
            window.localStorage.setItem(STORAGE_KEY, language);
        } catch {
            // Bahasa tetap aktif selama sesi berjalan.
        }
    }, [language, languageRestored]);

    const value = useMemo<LanguageContextValue>(
        () => ({
            language,
            setLanguage,
            t: (key) => messages[language][key],
        }),
        [language]
    );

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);

    if (!context) {
        throw new Error(
            "useLanguage harus digunakan di dalam LanguageProvider."
        );
    }

    return context;
}