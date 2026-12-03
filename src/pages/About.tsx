import { updatePageSeo } from "../utils/seo";
import { useLanguage } from "../contexts/LanguageContext";
import {
    useEffect,
    useId,
    useRef,
    type PointerEvent as ReactPointerEvent,
    useState
} from "react";
import {
    createPortal
} from "react-dom";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import TestimonialSection from "../components/sections/TestimonialSection";
import {
    getAboutUs,
    getTestimonials,
    getImageUrl,
} from "../services/api";
import type {
    ApiAboutUs,
    ApiTestimonial,
    AboutUs,
    AboutTeamMember,
} from "../types";

const fallbackImages = {
    hero: "/assets/home/image_1.png",
    profile: "/assets/home/image_2.png",
};

type LocalizedTeamMember = AboutTeamMember & {
    position_en?: string | null;
    certifications_en?: string | null;
    description_en?: string | null;
};

type LocalizedAboutUs = Omit<AboutUs, "team_members"> & {
    profile_title_en?: string | null;
    description_en?: string | null;
    philosophy_en?: string | null;
    team_members: LocalizedTeamMember[];
};

type AboutInitialData = {
    aboutUs: ApiAboutUs | null;
    testimonials: ApiTestimonial[];
};

function normalizeAboutUs(
    data: ApiAboutUs | null
): LocalizedAboutUs | null {
    if (!data) {
        return null;
    }

    const localizedData = data as ApiAboutUs & {
        profile_title_en?: string | null;
        description_en?: string | null;
        philosophy_en?: string | null;
        team_members?: (AboutTeamMember & {
            position_en?: string | null;
            certifications_en?: string | null;
            description_en?: string | null;
        })[];
    };

    return {
        id: data.id,
        profile_title: data.profile_title,
        profile_title_en: localizedData.profile_title_en ?? null,
        description: data.description,
        description_en: localizedData.description_en ?? null,
        philosophy: data.philosophy,
        philosophy_en: localizedData.philosophy_en ?? null,
        hero_image_url: getImageUrl(data.hero_image),
        profile_image_url: getImageUrl(data.profile_image),
        team_members: (localizedData.team_members ?? [])
            .filter((member) => member.is_active)
            .sort(
                (a, b) => a.sort_order - b.sort_order
            )
            .map((member) => ({
                ...member,
                photo_url: getImageUrl(
                    member.photo_url || member.photo_path
                ),
            })) as LocalizedTeamMember[],
    };
}

function InnerHero({
    image,
}: {
    image: string | null;
}) {
    const { t } = useLanguage();
    const [imageSrc, setImageSrc] = useState(
        image || fallbackImages.hero
    );

    useEffect(() => {
        setImageSrc(image || fallbackImages.hero);
    }, [image]);

    return (
        <section className="inner-hero about-hero-motion">
            <img
                src={imageSrc}
                alt={t("aboutHeroAlt")}
                onError={() => {
                    if (imageSrc !== fallbackImages.hero) {
                        setImageSrc(fallbackImages.hero);
                    }
                }}
            />

            <div className="inner-hero-shade" />

            <h1>{t("aboutHeading")}</h1>
        </section>
    );
}

function SectionTitle({
    title,
}: {
    title: string;
}) {
    return (
        <h2 className="lined-title">
            {title}
            <span />
        </h2>
    );
}

function PhilosophyAccordion({
    content,
}: {
    content: string;
}) {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] =useState(false);
    const panelId = `about-philosophy-${useId().replace(/:/g, "")}`;

    return (
        <section className="products-explanation-section page-width about-philosophy-section about-scroll-reveal about-philosophy-motion">
            <div className="products-explanation-heading">
                <p>{t("philosophyEyebrow")}</p>

                <h2>{t("philosophyTitle")}</h2>

                <span>{t("philosophyIntro")}</span>
            </div>

            <div className="products-explanation-groups">
                <div className={`products-explanation-group ${
                    isOpen ? "is-open" : ""
                }`}
                >
                    <button
                        type="button"
                        className="products-explanation-toggle"
                        onClick={() => setIsOpen((previous) => !previous)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                    >
                        
                        <span className="products-explanation-title-wrap">
                            <strong className="products-explanation-title">
                                {t("philosophyName")}
                            </strong>

                            <span className="products-explanation-subtitle">
                                {t("philosophySubtitle")}
                            </span>
                        </span>

                        <span className="products-explanation-toggle-icon">
                            <ChevronDown
                                size={22}
                                strokeWidth={1.7}
                            />
                        </span>
                    </button>
                    {isOpen && (
                        <div
                            id={panelId}
                            className="products-explanation-panel about-philosophy-panel"
                            >
                                <div className="about-philosophy-copy">
                                    <p>{content}</p>
                                </div>
                            </div>
                    )

                    }

                </div>
                
            </div>
        </section>
    );
}

function ProfileImage({
    image,
    onLoad,
}: {
    image: string | null;
    onLoad: () => void;
}) {
    const { t } = useLanguage();
    const [imageSrc, setImageSrc] = useState(
        image || fallbackImages.profile
    );

    useEffect(() => {
        setImageSrc(image || fallbackImages.profile);
    }, [image]);

    return (
        <img
            src={imageSrc}
            alt={t("aboutProfileAlt")}
            decoding="async"
            fetchPriority="high"
            onLoad={onLoad}
            onError={() => {
                if (imageSrc !== fallbackImages.profile) {
                    setImageSrc(fallbackImages.profile);
                }
            }}
        />
    );
}

function TeamCarousel({
    members,
}: {
    members: LocalizedTeamMember[];
}) {
    const { t, language } = useLanguage();
    const [selectedMember, setSelectedMember] =
    useState<LocalizedTeamMember | null>(null);

    const [activeIndex, setActiveIndex] = useState(0);
    const [carouselStep, setCarouselStep] = useState(190);
    
    const [visibleBefore, setVisibleBefore] = useState(3);
    const [visibleAfter, setVisibleAfter] = useState(2);

    const pointerStartX = useRef<number | null>(null);
    const suppressCardClick = useRef(false);

    useEffect(() => {
        function updateCarouselStep() {
            if (window.innerWidth <= 640) {
                
                setCarouselStep(120);
                setVisibleBefore(1);
                setVisibleAfter(1);
            } else if (window.innerWidth <= 900) {
                
                setCarouselStep(150);
                setVisibleBefore(2);
                setVisibleAfter(2);
            } else {
                
                setCarouselStep(190);
                setVisibleBefore(3);
                setVisibleAfter(3);
            }
        }

        updateCarouselStep();
        window.addEventListener("resize", updateCarouselStep);

        return () => {
            window.removeEventListener("resize", updateCarouselStep);
        };
    }, []);

    useEffect(() => {
        setActiveIndex((current) =>
            Math.min(current, Math.max(0, members.length - 1))
        );
    }, [members.length]);

    const moveCarousel = (direction: number) => {
        setActiveIndex((current) =>
            Math.max(
                0,
                Math.min(current + direction, members.length - 1)
            )
        );
    };

    const handlePointerDown = (
        event: ReactPointerEvent<HTMLDivElement>
    ) => {
        if (
            event.pointerType === "mouse" &&
            event.button !== 0
        ) {
            return;
        }

        pointerStartX.current = event.clientX;
        suppressCardClick.current = false;

    };

    const handlePointerUp = (
        event: ReactPointerEvent<HTMLDivElement>
    ) => {
        if (pointerStartX.current === null) return;

        const distance = pointerStartX.current - event.clientX;

        if (Math.abs(distance) > 45) {
            suppressCardClick.current = true;
            moveCarousel(distance > 0 ? 1 : -1);
        }

        pointerStartX.current = null;

        window.setTimeout(() => {
            suppressCardClick.current = false;
        }, 0);
    };

    const handlePointerCancel = () => {
        pointerStartX.current = null;
        suppressCardClick.current = false;
    };

    useEffect(() => {
        if (!selectedMember) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setSelectedMember(null);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [selectedMember]);

    if (!members.length) {
        return null;
    }

    return (
        <section className="team-section page-width about-scroll-reveal about-team-motion">
            <div className="team-heading">
                <h2>{t("teamHeading")}</h2>
                <p>{t("teamSubtitle")}</p>
            </div>

            <div className="team-carousel">

                {/* PANAH SEBELUMNYA */}
                {activeIndex > 0 && (
                    <button
                        type="button"
                        className="team-carousel-arrow team-carousel-arrow--prev"
                        onClick={() => moveCarousel(-1)}
                        aria-label={t("previousMember")}
                    >
                        <ChevronLeft size={58} strokeWidth={1.8} />
                    </button>
                )}

                {/* LAYERED CARD STAGE */}
                <div
                    className="team-track team-track--layered"
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerCancel}
                    onDragStart={(event) => event.preventDefault()}
                >
                    {members.map((member, index) => {
                        const position = index - activeIndex;
                        const distance = Math.abs(position);

                        if (
                            position < -visibleBefore ||
                            position > visibleAfter
                        ) {
                            return null;
                        }

                        const scale =
                            distance === 0
                                ? 1
                                : distance === 1
                                    ? 0.9
                                    : 0.76;

                        const style = {
                            transform:
                                `translate(-50%, -50%) ` +
                                `translateX(${position * carouselStep}px) ` +
                                `translateY(${distance * 12}px) ` +
                                `scale(${scale}) ` +
                                `rotateY(${-position * 10}deg)`,
                            zIndex: 10 - distance,
                            opacity: distance >= 2 ? 0.75 : 1,
                        };

                        return (
                            <button
                                type="button"
                                key={member.id}
                                className={`team-card team-layer-card ${
                                    distance === 0
                                        ? "is-active"
                                        : "is-side"
                                }`}
                                style={style}
                                onClick={() => {
                                    if (suppressCardClick.current) {
                                        suppressCardClick.current = false;
                                        return;
                                    }

                                    setSelectedMember(member);
                                }}
                                aria-label={`${t("viewMemberProfile")} ${member.name}`}
                            >
                                <div className="team-card__photo-stage">

                                    {!member.photo_url && (
                                        <div
                                            className="team-card__initial"
                                            aria-hidden="true"
                                        >
                                            {member.name.charAt(0).toUpperCase()}
                                        </div>
                                    )}

                                    {member.photo_url && (
                                        <img
                                            src={member.photo_url}
                                            alt={member.name}
                                            className="team-card__photo"
                                            loading="lazy"
                                            draggable={false}
                                            onError={(event) => {
                                                event.currentTarget.style.display = "none";
                                            }}
                                        />
                                    )}

                                    <div className="team-card__vertical" aria-hidden="true">
                                        {/* WATERMARK BESAR */}
                                        <span className="team-card__brand-muted team-card__brand-muted--left">
                                            AR4N
                                        </span>

                                        <span className="team-card__brand-muted team-card__brand-muted--right">
                                            GROUP
                                        </span>

                                        {/* WATERMARK EMAS */}
                                        <span className="team-card__brand--left">AR4N</span>
                                        <span className="team-card__brand--right">GROUP</span>
                                    </div>

                                    <div className="team-card__info">
                                        <h3>{member.name}</h3>

                                        {(language === "en"
                                            ? member.position_en || member.position
                                            : member.position) && (
                                            <p className="team-card__position">
                                                {language === "en"
                                                    ? member.position_en || member.position
                                                    : member.position}
                                            </p>
                                        )}
                                    </div>

                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* PANAH SELANJUTNYA */}
                {activeIndex < members.length - 1 && (
                    <button
                        type="button"
                        className="team-carousel-arrow team-carousel-arrow--next"
                        onClick={() => moveCarousel(1)}
                        aria-label={t("nextMember")}
                    >
                        <ChevronRight size={58} strokeWidth={1.8} />
                    </button>
                )}

            </div>

            {selectedMember &&
                createPortal(
                    <div
                        className="team-modal"
                        onClick={() => setSelectedMember(null)}
                    >
                        <div
                            className="team-modal__dialog"
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${t("memberProfile")} ${selectedMember.name}`}
                            onClick={(event) => event.stopPropagation()}
                        >
                            <button
                                type="button"
                                className="team-modal__close"
                                onClick={() => setSelectedMember(null)}
                                aria-label={t("closeProfile")}
                            >
                                ×
                            </button>

                            <div className="team-modal__photo">
                                {selectedMember.photo_url ? (
                                    <img
                                        src={selectedMember.photo_url}
                                        alt={selectedMember.name}
                                    />
                                ) : (
                                    <span>
                                        {selectedMember.name.charAt(0).toUpperCase()}
                                    </span>
                                )}
                            </div>

                            <div className="team-modal__content">
                                <span className="team-modal__eyebrow">
                                    AR4N GROUP · {t("memberProfile").toUpperCase()}
                                </span>

                                <h3>{selectedMember.name}</h3>

                                {(language === "en"
                                    ? selectedMember.position_en || selectedMember.position
                                    : selectedMember.position) && (
                                    <p className="team-modal__position">
                                        {language === "en"
                                            ? selectedMember.position_en || selectedMember.position
                                            : selectedMember.position}
                                    </p>
                                )}

                                {(language === "en"
                                    ? selectedMember.certifications_en || selectedMember.certifications
                                    : selectedMember.certifications) && (
                                    <div className="team-modal__detail">
                                        <span>{t("certification")}</span>
                                        <p>{language === "en"
                                            ? selectedMember.certifications_en || selectedMember.certifications
                                            : selectedMember.certifications}</p>
                                    </div>
                                )}

                                {(language === "en"
                                    ? selectedMember.description_en || selectedMember.description
                                    : selectedMember.description) && (
                                    <div className="team-modal__detail">
                                        <span>{t("memberAbout")}</span>
                                        <p>{language === "en"
                                            ? selectedMember.description_en || selectedMember.description
                                            : selectedMember.description}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </section>
    );
}

export default function About( {
    initialData,
}: {
    initialData?: AboutInitialData;
}) {
    const { t, language } = useLanguage();
    const [aboutUs, setAboutUs] = useState<LocalizedAboutUs | null>(
        () => initialData ? normalizeAboutUs(initialData.aboutUs) : null
    );

    const [testimonials, setTestimonials] = useState<ApiTestimonial[]>(
        () => initialData
            ? initialData.testimonials
                .filter((item) => item.is_active)
                .sort((a, b) => a.sort_order - b.sort_order)
            : []
    );

    const [loading, setLoading] = useState(!initialData);

    const [error, setError] = useState<string | null>(null);

    const [profileImageLoaded, setProfileImageLoaded] =
    useState(false);

    useEffect(() => {
        const seoContent =
            language === "en"
                ? {
                    title: "About AR4N Group | Architecture, Interior Design & Construction Cirebon",
                    description:
                        "Get to know AR4N Group, providing architecture, interior design, design-build, construction, and PBG and SLF assistance services in Cirebon.",
                    imageAlt:
                        "AR4N Group profile - Architecture, Interior Design and Design-Build Cirebon",
                    home: "Home",
                    about: "About Us",
                }
                : {
                    title: "Tentang AR4N Group | Jasa Arsitektur, Interior & Konstruksi Cirebon",
                    description:
                        "Kenali AR4N Group, perusahaan jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan PBG dan SLF di Cirebon.",
                    imageAlt:
                        "Profil AR4N Group - Jasa Arsitektur, Interior dan Design Build Cirebon",
                    home: "Beranda",
                    about: "Tentang Kami",
                };

        updatePageSeo({
            title: seoContent.title,
            description: seoContent.description,
            path: "/about",
            image: "/assets/thumbnail1.png",
            imageAlt: seoContent.imageAlt,
            robots: "index,follow",
            breadcrumbs: [
                { name: seoContent.home, path: "/" },
                { name: seoContent.about, path: "/about" },
            ],
            pageType: "AboutPage",
        });
    }, [language]);
    
    useEffect(() => {
        let active = true;

        // Data prerender tetap menjadi data awal.
        if (initialData) {
            setAboutUs(normalizeAboutUs(initialData.aboutUs));

            setTestimonials(
                [...initialData.testimonials]
                    .filter((item) => item.is_active)
                    .sort((a, b) => a.sort_order - b.sort_order)
            );

            setError(null);
            setLoading(false);
        }

        async function loadAboutPage() {
            try {
                if (!initialData) {
                    setLoading(true);
                }

                setError(null);

                // Ambil data terkini langsung dari API.
                const [aboutData, testimonialData] = await Promise.all([
                    getAboutUs({ fresh: true }),
                    getTestimonials({ fresh: true }),
                ]);

                if (!active) return;

                setAboutUs(normalizeAboutUs(aboutData));

                setTestimonials(
                    [...testimonialData]
                        .filter((item) => item.is_active)
                        .sort((a, b) => a.sort_order - b.sort_order)
                );
            } catch (reason) {
                if (!active) return;

                console.error(
                    "Failed to refresh About page data:",
                    reason
                );

                // Jika data prerender tersedia, pertahankan data tersebut.
                if (!initialData) {
                    setError("loadFailed");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadAboutPage();

        return () => {
            active = false;
        };
    }, [initialData]);

    useEffect(() => {
        if (loading) return;

        const elements = document.querySelectorAll<HTMLElement>(
            ".about-scroll-reveal"
        );

        if (!elements.length) return;

        if (!("IntersectionObserver" in window)) {
            elements.forEach((element) =>
                element.classList.add("is-visible")
            );
            return;
        }

        document.documentElement.classList.add("about-reveal-ready");

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -40px 0px",
            }
        );

        elements.forEach((element) => observer.observe(element));

        return () => {
            observer.disconnect();
            document.documentElement.classList.remove(
                "about-reveal-ready"
            );
        };
    }, [loading]);

    if (loading) {
        return (
            <MainLayout page="about" headerOverlay>
                <InnerHero image={null} />

                <section className="about-page page-width">
                    <p>{t("loadingAbout")}</p>
                </section>
            </MainLayout>
        );
    }

    if (error) {
        return (
            <MainLayout page="about" headerOverlay>
                <InnerHero image={null} />

                <section className="about-page page-width">
                    <h2>{t("contentLoadError")}</h2>
                    <p>{t("aboutLoadError")}</p>

                    <button
                        className="outline-button"
                        onClick={() =>
                            window.location.reload()
                        }
                    >
                        {t("tryAgain")}
                    </button>
                </section>
            </MainLayout>
        );
    }

    return (
        <MainLayout page="about" headerOverlay>
            <InnerHero
                image={aboutUs?.hero_image_url ?? null}
            />
                        
            <section className="about-page page-width about-profile-motion">
                <div
                    className={`profile-block ${
                        profileImageLoaded ? "is-ready" : ""
                    }`}
                >
                    <ProfileImage
                        image={aboutUs?.profile_image_url ?? null}
                        onLoad={() => setProfileImageLoaded(true)}
                    />

                    <div>
                        <SectionTitle title={t("profile")} />

                        <h3>
                            {language === "en"
                                ? aboutUs?.profile_title_en || aboutUs?.profile_title || "AR4N GROUP"
                                : aboutUs?.profile_title || "AR4N GROUP"}
                        </h3>

                        <p>
                            {language === "en"
                                ? aboutUs?.description_en || aboutUs?.description || t("aboutFallback")
                                : aboutUs?.description || t("aboutFallback")}
                        </p>
                    </div>
                </div>
            </section>

            <TeamCarousel
                members={aboutUs?.team_members ?? []}
            />

            <div className="about-scroll-reveal about-testimonial-motion">
                <TestimonialSection
                    testimonials={testimonials}
                />
            </div>

            {(language === "en"
                ? aboutUs?.philosophy_en || aboutUs?.philosophy
                : aboutUs?.philosophy)?.trim() && (
                <PhilosophyAccordion
                    content={language === "en"
                        ? aboutUs?.philosophy_en || aboutUs?.philosophy || ""
                        : aboutUs?.philosophy || ""}
                />
            )}
        </MainLayout>
    );
}
