import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { updatePageSeo } from "../utils/seo";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import Header from "../components/layout/Header";
import MainLayout from "../components/layout/MainLayout";
import ProjectModal from "../components/projects/ProjectModal";
import {
    getDashboard,
    getProjects,
    getImageUrl,
} from "../services/api";
import type {
    ApiDashboard,
    ApiProjectsResponse,
    Dashboard,
    Project,
} from "../types";

const images = {
    hero: "/assets/home/image_1.png",
    officeTwo: "/assets/home/image_4.png",
    officeThree:
        "https://images.pexels.com/photos/37429756/pexels-photo-37429756.png?auto=compress&cs=tinysrgb&h=650&w=940",
};

type LocalizedDashboard = Dashboard & {
    title_about_en?: string | null;
    description_about_en?: string | null;
    title_home_en?: string | null;
    subtitle_home_en?: string | null;
    description_home_en?: string | null;
    descbutton_home_en?: string | null;
};

type HomeProject = Project & {
    thumbnail_path?: string | null;
    thumbnail_url?: string | null;
    title_en?: string | null;
    description_en?: string | null;
    category_name_en?: string | null;
};

type HomeInitialData = {
    dashboard: ApiDashboard | null;
    projects: ApiProjectsResponse;
};

function normalizeDashboard(
    data: ApiDashboard | null
): LocalizedDashboard | null {
    if (!data) {
        return null;
    }

    const localized = data as ApiDashboard & {
        title_about_en?: string | null;
        description_about_en?: string | null;
        title_home_en?: string | null;
        subtitle_home_en?: string | null;
        description_home_en?: string | null;
        descbutton_home_en?: string | null;
    };

    return {
        id: data.id,
        hero_image_url: getImageUrl(data.hero_image),
        title_about_en: localized.title_about_en ?? null,
        description_about_en: localized.description_about_en ?? null,
        title_home_en: localized.title_home_en ?? null,
        subtitle_home_en: localized.subtitle_home_en ?? null,
        description_home_en: localized.description_home_en ?? null,
        descbutton_home_en: localized.descbutton_home_en ?? null,
        link_contact: data.link_contact,
        title_about: data.title_about,
        description_about: data.description_about,
        count_about: data.count_about,
        years_about: data.years_about,
        percent_about: data.percent_about,
        title_home: data.title_home,
        subtitle_home: data.subtitle_home,
        description_home: data.description_home,
        image_home_url: getImageUrl(data.image_home),
        descbutton_home: data.descbutton_home,
        linkbutton_home:
            data.linkbutton_home || data.link_contact,
    };
}

function normalizeProjects(
    data: ApiProjectsResponse
): HomeProject[] {
    return (data.projects ?? []).map((project) => {
        const localized = project as Project & {
            title_en?: string | null;
            description_en?: string | null;
            category?: (NonNullable<Project["category"]> & {
                name_en?: string | null;
            }) | null;
        };
        return {
        ...project,
        title_en: localized.title_en ?? null,
        description_en: localized.description_en ?? null,
        category_name_en: localized.category?.name_en ?? null,

        thumbnail_path: project.thumbnail_path ?? null,

        thumbnail_url: getImageUrl(
            project.thumbnail_url || project.thumbnail_path
        ),

        category: project.category ?? null,

        images: (project.images ?? [])
            .map((image) => ({
                ...image,
                image_url:
                    getImageUrl(
                        image.image_url || image.image_path
                    ) ?? "",
            }))
            .sort(
                (a, b) => a.sort_order - b.sort_order
            ),
        };
    });
}

export default function Home({
    initialData,
}: {
    initialData?: HomeInitialData;
}) {
    const navigate = useNavigate();
    const { t, language } = useLanguage();

    useEffect(() => {

        const seoContent = language === "en"
            ? {
                title: "Architecture, Interior Design & Design-Build Services in Cirebon | AR4N Group",
                description: "AR4N Group provides architecture, interior design, design-build, construction, and building permit consulting services in Cirebon.",
            }
            : {
                title: "AR4N Group | Jasa Arsitek, Interior & Design Build Cirebon",
                description: "AR4N Group melayani jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan pengurusan PBG dan SLF di Cirebon.",
            };

        updatePageSeo({
            ...seoContent,
            path: window.location.pathname,
            image: "/assets/thumbnail1.png",
            breadcrumbs: [],
        });
    }, [language]);
        

    const [dashboard, setDashboard] =
    useState<LocalizedDashboard | null>(
        () => initialData
            ? normalizeDashboard(initialData.dashboard)
            : null
    );

    const [projects, setProjects] =
        useState<HomeProject[]>(
            () => initialData
                ? normalizeProjects(initialData.projects)
                : []
        );

    const [loading, setLoading] =
        useState(!initialData);

    const [error, setError] =
        useState<string | null>(null);

    const [selectedProject, setSelectedProject] =
        useState<HomeProject | null>(null);

    const [showAllGallery, setShowAllGallery] =
        useState(false);

    useEffect(() => {
        if (loading) return;

        const elements = document.querySelectorAll<HTMLElement>(
            ".home-motion-reveal"
        );

        if (!elements.length) return;

        if (!("IntersectionObserver" in window)) {
            elements.forEach((element) =>
                element.classList.add("is-visible")
            );
            return;
        }

        document.documentElement.classList.add(
            "home-motion-ready"
        );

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

        elements.forEach((element) =>
            observer.observe(element)
        );

        return () => {
            observer.disconnect();
            document.documentElement.classList.remove(
                "home-motion-ready"
            );
        };
    }, [loading]);

    useEffect(() => {
        if (initialData) {
            setDashboard(
                normalizeDashboard(initialData.dashboard)
            );

            setProjects(
                normalizeProjects(initialData.projects)
            );

        setError(null);
        setLoading(false);

        return;
        }

        let active = true;

        async function loadHomeData() {
            try {
                setLoading(true);
                setError(null);

                const [
                    dashboardData,
                    projectData,
                ] = await Promise.all([
                    getDashboard(),
                    getProjects(),
                ]);

                if (!active) {
                    return;
                }

                setDashboard(
                    normalizeDashboard(dashboardData)
                );

                setProjects(
                    normalizeProjects(projectData)
                );
                
            } catch (reason) {
                if (!active) {
                    return;
                }

                console.error("Failed to load homepage data:", reason);
                setError("loadFailed");
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadHomeData();

        return () => {
            active = false;
        };
    }, []);

    const homeProjects = projects.slice(0, 4);

    const galleryImages = projects.flatMap((project) => {
        if (!project.thumbnail_url) {
            return [];
        }

        return [
            {
                id: project.id,
                image_url: project.thumbnail_url,
                projectTitle: language === "en"
                    ? project.title_en || project.title
                    : project.title,
                project,
            },
        ];
    });

    const visibleGalleryImages = showAllGallery
        ? galleryImages
        : galleryImages.slice(0, 8);

    if (loading) {
        return (
            <MainLayout page="home">
                <section className="intro section-pad home-motion-reveal">
                    <img
                        className="hero-image"
                        src={images.hero}
                        alt="AR4N Group"
                    />

                    <div className="hero-shade" />

                    <div className="hero-header">
                        <Header page="home" />
                    </div>

                    <div className="hero-content page-width">
                        <p className="eyebrow">
                            {t("homeHeroEyebrow")}
                        </p>

                        <h1>
                            AR4N
                            <br />
                            <span>GROUP</span>
                        </h1>

                        <p>{t("loadingContent")}</p>
                    </div>

                    <div className="scroll-cue">
                        <span />
                        {t("scrollToExplore")}
                    </div>
                </section>
            </MainLayout>
        );
    }

    if (error) {
        return (
            <MainLayout page="home">
                <section className="intro section-pad home-motion-reveal">
                    <h2>{t("contentLoadError")}</h2>

                    <p>{t("homeLoadError")}</p>

                    <button
                        className="outline-button"
                        onClick={() => window.location.reload()}
                    >
                        {t("tryAgain")}
                    </button>
                </section>
            </MainLayout>
        );
    }

    return (
        <MainLayout page="home">
            <section className="hero">
                <img
                    className="hero-image"
                    src={
                        dashboard?.hero_image_url ||
                        images.hero
                    }
                    alt="AR4N Group"
                />

                <div className="hero-shade" />

                <div className="hero-header">
                    <Header page="home" />
                </div>

                <div className="hero-content page-width">
                    <p className="eyebrow">
                        {t("homeHeroEyebrow")}
                    </p>

                    <h1>
                        AR4N
                        <br />
                        <span>GROUP</span>
                    </h1>

                    <button
                        className="outline-button"
                        onClick={() => {
                            if (dashboard?.link_contact) {
                                window.open(
                                    dashboard.link_contact,
                                    "_blank",
                                    "noopener,noreferrer"
                                );
                            } else {
                                navigate("/about");
                            }
                        }}
                    >
                        {t("contact")}
                        <ArrowUpRight size={14} />
                    </button>
                </div>

                <div className="scroll-cue">
                    <span />
                    {t("scrollToExplore")}
                </div>
            </section>

            <section
                className="intro section-pad home-motion-reveal"
                id="home-about"
            >
                <div className="page-width narrow-copy">
                    <p className="section-kicker">
                        {t("aboutKicker")}
                    </p>

                    <h2 className="home-about-title">
                        {language === "en"
                            ? dashboard?.title_about_en || dashboard?.title_about || t("aboutFallbackTitle")
                            : dashboard?.title_about || t("aboutFallbackTitle")}
                    </h2>

                    <p className="body-copy">
                        {language === "en"
                            ? dashboard?.description_about_en || dashboard?.description_about || t("aboutFallbackDescription")
                            : dashboard?.description_about || t("aboutFallbackDescription")}
                    </p>
                </div>

                <div className="section-trusted">
                    <h2>{t("trustedByManyClients")}</h2>
                </div>

                <div className="page-width stats-row">
                    <div className="stat">
                        <strong>
                            {dashboard?.count_about || "134"}
                            <span>+</span>
                        </strong>

                        <small>{t("projectsCompleted")}</small>
                    </div>

                    <div className="stat">
                        <strong>
                            {dashboard?.years_about || "8"}
                            <span>+</span>
                        </strong>

                        <small>{t("yearsExperience")}</small>
                    </div>

                    <div className="stat">
                        <strong>
                            {dashboard?.percent_about || "98"}
                            <span>%</span>
                        </strong>

                        <small>{t("clientSatisfaction")}</small>
                    </div>
                </div>
            </section>

            <section className="work section-pad home-motion-reveal">
                <div className="page-width">
                    <div className="section-heading">
                        <div>
                            <p className="section-kicker">
                                {t("selectedWorkKicker")}
                            </p>

                            <h2>{t("ourProjects")}</h2>
                        </div>

                        <button
                            className="text-link"
                            onClick={() => navigate("/works")}
                        >
                            {t("viewAllWork")}
                            <ArrowUpRight size={15} />
                        </button>
                    </div>

                    <div className="project-grid">
                        {homeProjects.map((project, index) => (
                            <article
                                className="project-card cursor-pointer"
                                key={project.id}
                                onClick={() =>
                                    setSelectedProject(project)
                                }
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" ||
                                        event.key === " "
                                    ) {
                                        event.preventDefault();
                                        setSelectedProject(project);
                                    }
                                }}
                                tabIndex={0}
                            >
                                <div className="project-image">
                                    <img
                                        src={
                                            project.thumbnail_url ||
                                            images.officeThree
                                        }
                                        alt={language === "en" ? project.title_en || project.title : project.title}
                                    />

                                    <span>
                                        {String(index + 1).padStart(
                                            2,
                                            "0"
                                        )}
                                    </span>
                                </div>

                                <div className="project-meta">
                                    <div>
                                        <h3>{language === "en" ? project.title_en || project.title : project.title}</h3>

                                        <p>
                                            {(language === "en"
                                                ? project.category_name_en || project.category?.name
                                                : project.category?.name) || t("uncategorized")}
                                        </p>
                                    </div>

                                    <button
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            setSelectedProject(project);
                                        }}
                                        aria-label={`${t("viewProject")} ${language === "en" ? project.title_en || project.title : project.title}`}
                                    >
                                        <Plus size={17} />
                                    </button>
                                </div>
                            </article>
                        ))}

                        {homeProjects.length === 0 && (
                            <p>{t("noFeaturedProjects")}</p>
                        )}
                    </div>
                </div>
            </section>

            <section className="feature section-pad home-motion-reveal">
                <div className="page-width feature-inner">
                    <div className="feature-image">
                        <img
                            src={
                                dashboard?.image_home_url ||
                                images.officeTwo
                            }
                            alt={t("officeImageAlt")}
                        />
                    </div>

                    <div className="feature-copy">
                        <p className="section-kicker">
                            03 /{" "}
                            {language === "en"
                                ? dashboard?.title_home_en || dashboard?.title_home || t("studio")
                                : dashboard?.title_home || t("studio")}
                        </p>

                        <h2>
                            {language === "en"
                                ? dashboard?.subtitle_home_en || dashboard?.subtitle_home || t("studioHeadline")
                                : dashboard?.subtitle_home || t("studioHeadline")}
                        </h2>

                        <p className="body-copy">
                            {language === "en"
                                ? dashboard?.description_home_en || dashboard?.description_home || t("studioDescription")
                                : dashboard?.description_home || t("studioDescription")}
                        </p>

                        <button
                            className="outline-button light"
                            onClick={() => {
                                const link =
                                    dashboard?.linkbutton_home;

                                if (link) {
                                    window.open(
                                        link,
                                        "_blank",
                                        "noopener,noreferrer"
                                    );
                                } else {
                                    navigate("/about");
                                }
                            }}
                        >
                            {language === "en"
                                ? dashboard?.descbutton_home_en || dashboard?.descbutton_home || t("discoverOurApproach")
                                : dashboard?.descbutton_home || t("discoverOurApproach")}

                            <ArrowUpRight size={14} />
                        </button>
                    </div>
                </div>
            </section>

            <section className="gallery section-pad home-motion-reveal">
                <div className="page-width">
                    <div className="section-heading">
                        <div>
                            <p className="section-kicker">
                                {t("projectDocumentationKicker")}
                            </p>
                            <h2>{t("projectGallery")}</h2>
                        </div>

                        <p className="gallery-note">
                            {galleryImages.length} {t("photos")}
                        </p>
                    </div>

                    {visibleGalleryImages.length > 0 ? (
                        <div className="gallery-grid">
                            {visibleGalleryImages.map((image, index) => (
                                <button
                                    type="button"
                                    className={`gallery-item gallery-${(index % 8) + 1}`}
                                    key={image.id}
                                    onClick={() =>
                                        setSelectedProject(image.project)
                                    }
                                    aria-label={`${t("viewProject")} ${image.projectTitle}`}
                                >
                                    <img
                                        src={image.image_url}
                                        alt={image.projectTitle}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="body-copy">
                            {t("noProjectsToDisplay")}
                        </p>
                    )}

                    {galleryImages.length > 8 && (
                        <div className="center-action">
                            <button
                                type="button"
                                className="outline-button"
                                onClick={() =>
                                    setShowAllGallery((current) => !current)
                                }
                            >
                                {showAllGallery
                                    ? t("showLess")
                                    : t("viewMoreProjects")}

                                <ArrowUpRight size={14} />
                            </button>
                        </div>
                    )}
                </div>
            </section>
            
                {selectedProject && (
                    <ProjectModal
                        project={{
                            ...selectedProject,
                            title: language === "en"
                                ? selectedProject.title_en || selectedProject.title
                                : selectedProject.title,
                            description: language === "en"
                                ? selectedProject.description_en || selectedProject.description
                                : selectedProject.description,
                        }}
                        onClose={() =>
                            setSelectedProject(null)
                        }
                    />
                )}
        </MainLayout>
    );
}