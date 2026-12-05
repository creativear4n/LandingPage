import { useLanguage } from "../contexts/LanguageContext";
import {
    updatePageSeo,
    updateProjectCollectionSchema,
} from "../utils/seo";
import { useEffect, useState } from "react";

import {
    Link,
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Search,
    X,
} from "lucide-react";

import MainLayout from "../components/layout/MainLayout";

import {
    getProducts,
    getProjects,
    getPriceList,
    getImageUrl,
} from "../services/api";

import type {
    ApiProduct,
    ApiProject,
    ApiProjectCategory,
    ApiProjectImage,
    ApiProjectsResponse,
} from "../types";

export type CategorySlug =
    | "design"
    | "buildings"
    | "pbg-slf";

export type CategoryConfig = {
    apiName: string;
    title: string;
};

type ApiProjectHeroImage = {
    id_product: number;
    hero_image: string | null;
    hero_image_url?: string | null;
};

type ApiPbgProject = {
    id: number;
    company_name_en?: string | null;
    description_en?: string | null;
    id_product?: number | null;
    company_name: string;
    work_area: number | string | null;
    description: string | null;
    logo_path: string | null;
    sort_order?: number;

    product?: {
        id: number;
        name_product: string;
    } | null;
};

export type ApiProjectsResponseWithPbg = ApiProjectsResponse & {
    pbg_projects?: ApiPbgProject[];
    project_hero_images?: ApiProjectHeroImage[];
};

export const projectCategories: Record<CategorySlug, CategoryConfig> = {
    design: {
        apiName: "desain",
        title: "Design",
    },

    buildings: {
        apiName: "building",
        title: "Buildings",
    },

    "pbg-slf": {
        apiName: "pbg & slf",
        title: "PBG & SLF",
    },
};

export type ProjectSeoConfig = {
    title: string;
    description: string;
    robots: "index,follow" | "noindex,follow";
};

export const projectSeo: Record<
    CategorySlug,
    ProjectSeoConfig
    > = {
    design: {
        title: "AR4N Group | Portofolio Proyek Arsitektur & Interior Cirebon",
        description:
            "Lihat portofolio proyek desain arsitektur dan interior AR4N Group. Jelajahi hasil perencanaan hunian dan bangunan komersial dengan pendekatan fungsi dan karakter ruang.",
        robots: "index,follow",
    },

    buildings: {
        title: "AR4N Group | Portofolio Proyek Konstruksi & Design Build",
        description:
            "Jelajahi portofolio proyek pembangunan, renovasi, dan design build AR4N Group dengan perhatian pada kualitas pengerjaan dan kebutuhan setiap bangunan.",
        robots: "index,follow",
    },

    "pbg-slf": {
        title: "AR4N Group | Portofolio Pengurusan PBG & SLF",
        description:
            "Informasi proyek pendampingan pengurusan Persetujuan Bangunan Gedung (PBG) dan Sertifikat Laik Fungsi (SLF) oleh AR4N Group.",
        robots: "index,follow",
    },
};

export type ProjectData = {
    id: number;
    id_product: number;
    id_project_category: number;
    title: string;
    title_en?: string | null;
    description: string | null;
    description_en?: string | null;
    category: ApiProjectCategory | null;
    thumbnail_url: string | null;
    sort_order: number;
    work_area?: number | string | null;
    is_pbg?: boolean;
    thumbnail_path?: string | null;

    images: {
        id: number;
        id_project: number;
        image_path: string;
        image_url: string;
        sort_order: number;
    }[];
};

export type ProjectModalData = Pick<
    ProjectData,
    | "title"
    | "title_en"
    | "description"
    | "description_en"
    | "thumbnail_url"
    | "thumbnail_path"
    | "work_area"
    | "is_pbg"
    | "images"
>;

export function isCategorySlug(
    value: string | undefined
): value is CategorySlug {
    return (
        value !== undefined &&
        Object.prototype.hasOwnProperty.call(
            projectCategories,
            value
        )
    );
}

function normalizeProductName(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}

function normalizeSearchText(value: string): string{
    return value
    .normalize("NFKC")
    .toLocaleLowerCase("id-ID")
    .trim()
    .replace(/\s+/g, " ");
}

function getLocalizedProjectTitle(
    project: Pick<ProjectData, "title" | "title_en">,
    language: "en" | "id"
): string {
    return language === "en" && project.title_en?.trim()
        ? project.title_en.trim()
        : project.title;
}

function getLocalizedProjectDescription(
    project: Pick<ProjectData, "description" | "description_en">,
    language: "en" | "id"
): string | null {
    return language === "en" && project.description_en?.trim()
        ? project.description_en.trim()
        : project.description;
}

function getLocalizedCategoryTitle(
    category: CategorySlug,
    t: (key: "design" | "buildings" | "pbgSlf") => string
): string {
    return category === "design"
        ? t("design")
        : category === "buildings"
            ? t("buildings")
            : t("pbgSlf");
}

export function findProductByCategory(
    products: ApiProduct[],
    category: CategorySlug,
    config: CategoryConfig
): ApiProduct | null {
    return (
        products.find((item) => {
            const normalizedName = normalizeProductName(
                item.name_product
            );

            if (category === "pbg-slf") {
                const compactName = normalizedName.replace(
                    /[^a-z0-9]/g,
                    ""
                );

                return (
                    compactName.includes("pbg") &&
                    compactName.includes("slf")
                );
            }

            return normalizedName === config.apiName;
        }) ?? null
    );
}

function getCmsMediaUrl(
    path: string | null | undefined
): string | null {
    return getImageUrl(path);
}

function formatWorkArea(
    value: number | string | null | undefined
): string | null {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) {
        return null;
    }

    return new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 2,
    }).format(numericValue);
}

function normalizeProject(
    project: ApiProject
): ProjectData {
    const localized = project as ApiProject & {
        title_en?: string | null;
        description_en?: string | null;
    };
    return {
        id: project.id,

        id_product: Number(
            project.id_product ?? project.product?.id
        ),

        id_project_category: project.id_project_category,

        title: project.title,
        title_en: localized.title_en ?? null,

        description: project.description,
        description_en: localized.description_en ?? null,

        category: project.category ?? null,

        thumbnail_url: getCmsMediaUrl(
            project.thumbnail_url ||
            project.thumbnail_path
        ),

        thumbnail_path: project.thumbnail_path ?? null,

        sort_order: project.sort_order ?? 0,

        is_pbg: false,

        images: (project.images ?? [])
            .slice()
            .sort(
                (a, b) => a.sort_order - b.sort_order
            )
            .slice(0, 20)
            .map((image: ApiProjectImage) => ({
                id: image.id,

                id_project: image.id_project,

                image_path: image.image_path,

                image_url:
                    getCmsMediaUrl(
                        image.image_url || image.image_path
                    ) ?? "",

                sort_order: image.sort_order,
            })),
    };
}

function normalizeProjects(
    response: ApiProjectsResponse,
    productId: number
): ProjectData[] {
    return (response.projects ?? [])
        .filter((project) => {
            const currentProductId =
                project.id_product ?? project.product?.id;

            return (
                currentProductId !== null &&
                currentProductId !== undefined &&
                Number(currentProductId) === Number(productId)
            );
        })
        .map(normalizeProject)
        .sort(
            (a, b) => a.sort_order - b.sort_order
        );
}


function normalizePbgProjects(
    response: ApiProjectsResponseWithPbg,
    productId: number
): ProjectData[] {
    return (response.pbg_projects ?? [])
        .filter((project) => {
            const currentProductId =
                project.id_product ?? project.product?.id;

            return (
                currentProductId !== null &&
                currentProductId !== undefined &&
                Number(currentProductId) === Number(productId)
            );
        })
        .map((project) => ({
            id: project.id,

            id_product: Number(
                project.id_product ?? project.product?.id
            ),

            id_project_category: 0,

            title: project.company_name,
            title_en: project.company_name_en ?? null,

            description: project.description ?? null,
            description_en: project.description_en ?? null,

            category: null,

            thumbnail_url: getCmsMediaUrl(
                project.logo_path
            ),

            sort_order: project.sort_order ?? 0,

            work_area: project.work_area,

            is_pbg: true,

            images: [],
        }))
        .sort(
            (a, b) => a.sort_order - b.sort_order
        );
}


export function normalizeProjectsByCategory(
    response: ApiProjectsResponseWithPbg,
    productId: number,
    category: CategorySlug
): ProjectData[] {
    if (category === "pbg-slf") {
        return normalizePbgProjects(
            response,
            productId
        );
    }

    return normalizeProjects(
        response,
        productId
    );
}

export type ProjectsInitialData = {
    products: Awaited<ReturnType<typeof getProducts>>;
    projects: Awaited<ReturnType<typeof getProjects>>;
};

function prepareProjectsCategoryData(
    category: CategorySlug,
    initialData: ProjectsInitialData
) {
    const config = projectCategories[category];

    const product = findProductByCategory(
        initialData.products,
        category,
        config
    );

    if (!product) {
        return null;
    }

    const projectsResponse =
        initialData.projects as ApiProjectsResponseWithPbg;

    const selectedHero = (
        projectsResponse.project_hero_images ?? []
    ).find(
        (item) =>
            Number(item.id_product) === Number(product.id)
    );

    return {
        product,

        projects: normalizeProjectsByCategory(
            projectsResponse,
            product.id,
            category
        ),

        heroImage: getCmsMediaUrl(
            selectedHero?.hero_image_url ||
            selectedHero?.hero_image
        ),
    };
}

function ProjectsHero({
    image,
    title,
}: {
    image?: string | null;
    title?: string;
}) {
    return (
        <section className="inner-hero projects-hero projects-hero-axiom">
            {image && (
                <img
                    src={image}
                    alt={`AR4N Group ${title}`}
                />
            )}

            <div className="inner-hero-shade" />

            <div className="projects-hero-content">
                <h1>{title}</h1>
            </div>
        </section>
    );
}


function ProjectLoading({
    title,
}: {
    title?: string;
}) {
    const { t } = useLanguage();
    return (
        <MainLayout page="works" headerOverlay>
            <ProjectsHero title={title} />

            <div className="projects-loading">
                <span className="projects-spinner" />
                <p>{t("loadingProjects")}</p>
            </div>
        </MainLayout>
    );
}

function ProjectError({
    message,
    title,
}: {
    message: string;
    title?: string;
}) {
    const { t } = useLanguage();
    return (
        <MainLayout page="works" headerOverlay>
            <ProjectsHero title={title} />

            <div className="page-width projects-error">
                <h2>{t("projectsErrorTitle")}</h2>

                <p>{message === "categoryNotFound"
                    ? t("categoryNotFound")
                    : t("projectsLoadError")}
                </p>

                <button
                    className="outline-button"
                    onClick={() => window.location.reload()}
                >
                    {t("tryAgain")}
                </button>
            </div>
        </MainLayout>
    );
}

export default function Projects({
    manageSeo = true,
    initialData,
}: {
    manageSeo?: boolean;
    initialData?: ProjectsInitialData;
}) {
    const { t, language } = useLanguage();

    const { category } = useParams();

    const initialCategoryData =
        initialData && isCategorySlug(category)
            ? prepareProjectsCategoryData(
                category,
                initialData
            )
        : null;

    const [projectHeroImage, setProjectHeroImage] =
        useState<string | null>(
            initialCategoryData?.heroImage ?? null
        );


    const categoryConfig = isCategorySlug(category)
        ? projectCategories[category]
        : null;
    const localizedCategoryTitle = isCategorySlug(category)
        ? getLocalizedCategoryTitle(category, t)
        : undefined;

    const [projects, setProjects] =
        useState<ProjectData[]>(
            initialCategoryData?.projects ?? []
        );


    const [loadedCategory, setLoadedCategory] =
        useState<CategorySlug | null>(
            initialCategoryData && isCategorySlug(category)
                ? category
                : null
        );


    const [searchQuery, setSearchQuery] = useState("");

    const [product, setProduct] =
        useState<ApiProduct | null>(
            initialCategoryData?.product ?? null
        );

    const [loading, setLoading] =
        useState(!initialData);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        const seoContent: Record<
            CategorySlug,
            ProjectSeoConfig
        > = language === "en"
            ? {
                design: {
                    title: "AR4N Group | Architecture & Interior Design Projects Cirebon",
                    description:
                        "Explore AR4N Group's architecture and interior design portfolio, including residential and commercial projects.",
                    robots: "index,follow",
                },
                buildings: {
                    title: "AR4N Group | Construction & Design-Build Portfolio",
                    description:
                        "Explore construction, renovation, and design-build projects by AR4N Group.",
                    robots: "index,follow",
                },
                "pbg-slf": {
                    title: "AR4N Group | PBG & SLF Project Portfolio",
                    description:
                        "Explore AR4N Group's building permit and certificate of functional suitability assistance projects.",
                    robots: "index,follow",
                },
            }
            : projectSeo;
        if (!manageSeo) return;

        if (!isCategorySlug(category)) {
            updatePageSeo({
                title: language === "en"
                    ? "Projects | AR4N Group"
                    : "Proyek | AR4N Group",
                description: language === "en"
                    ? "Explore AR4N Group's architecture, interior design, and construction portfolio."
                    : "Jelajahi portofolio proyek arsitektur, interior, dan konstruksi AR4N Group.",
                path: category
                    ? `/projects/${category}`
                    : "/projects",
                robots: "noindex,follow",
                breadcrumbs: [],
            });

            return;
        }

        const categoryTitle = getLocalizedCategoryTitle(category, t);

        updatePageSeo({
            ...seoContent[category],
            path: `/projects/${category}`,
            breadcrumbs: [
                {
                    name: t("home"),
                    path: "/",
                },
                {
                    name: `${categoryTitle} ${language === "en" ? "Projects" : "Proyek"}`,
                    path: `/projects/${category}`,
                },
            ],
        });
    }, [category, manageSeo, language]);

    useEffect(() => {
        if (initialData) {
            if (!isCategorySlug(category)) {
                setLoadedCategory(null);
                setProjectHeroImage(null);
                setProduct(null);
                setProjects([]);
                setError("categoryNotFound");
                setLoading(false);
                return;
            }

            const prepared = prepareProjectsCategoryData(
                category,
                initialData
            );

            if (!prepared) {
                setLoadedCategory(null);
                setProjectHeroImage(null);
                setProduct(null);
                setProjects([]);
                setError("categoryNotFound");
                setLoading(false);
                return;
            }

            setProjectHeroImage(prepared.heroImage);
            setProduct(prepared.product);
            setProjects(prepared.projects);
            setLoadedCategory(category);

            setError(null);
            setLoading(false);

            return;
        }

        let active = true;

        async function loadProjects() {
            if (!isCategorySlug(category)) {
                setLoadedCategory(null);
                setLoading(false);
                setProjectHeroImage(null);
                setProduct(null);
                setProjects([]);
                setError("categoryNotFound");
                return;
            }

            const config = projectCategories[category];

            try {
                setLoadedCategory(null);
                setLoading(true);
                setError(null);
                setProjectHeroImage(null);
                setProduct(null);
                setProjects([]);

                const [
                    productsResponse,
                    projectsResponse,
                ] = await Promise.all([
                    getProducts(),
                    getProjects(),
                ]);

                if (!active) return;

                const selectedProduct = findProductByCategory(
                    productsResponse,
                    category,
                    config
                );

                if (!selectedProduct) {
                    throw new Error(
                        `Data kategori ${config.title} belum tersedia di API.`
                    );
                }

                const projectsData =
                    projectsResponse as ApiProjectsResponseWithPbg;

                const selectedHero = (
                    projectsData.project_hero_images ?? []
                ).find(
                    (item) =>
                        Number(item.id_product) ===
                        Number(selectedProduct.id)
                );

                const normalizedProjects =
                    normalizeProjectsByCategory(
                        projectsData,
                        selectedProduct.id,
                        category
                    );

                if (!active) return;

                setProjectHeroImage(
                    getCmsMediaUrl(
                        selectedHero?.hero_image_url ||
                        selectedHero?.hero_image
                    )
                );

                setProduct(selectedProduct);
                setProjects(normalizedProjects);
                setLoadedCategory(category);

            } catch (reason) {
                if (!active) return;

                setLoadedCategory(null);
                setProjectHeroImage(null);

                console.error(
                    "Failed to load Projects page:",
                    reason
                );

                setError("loadFailed");

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProjects();

        return () => {
            active = false;
        };
    }, [category, initialData]);

    // Buat structured data CollectionPage setelah data kategori selesai dimuat.
    useEffect(() => {
        if (
            !manageSeo ||
            loading ||
            error ||
            !isCategorySlug(category) ||
            loadedCategory !== category ||
            projects.length === 0
        ) {
            updateProjectCollectionSchema(
                undefined,
                category
                    ? `/projects/${category}`
                    : "/projects"
            );

            return;
        }

        const localizedCategoryTitle = getLocalizedCategoryTitle(category, t);
        const config = language === "en"
            ? {
                design: { description: "Explore AR4N Group's architecture and interior design portfolio, including residential and commercial projects." },
                buildings: { description: "Explore construction, renovation, and design-build projects by AR4N Group." },
                "pbg-slf": { description: "Explore AR4N Group's PBG and SLF assistance project portfolio." },
            }[category]
            : projectSeo[category];

        updateProjectCollectionSchema(
            {
                name: `${localizedCategoryTitle} ${language === "en" ? "Projects" : "Proyek"}`,
                description: config.description,
                items: projects.map((project) => ({
                    name: getLocalizedProjectTitle(project, language),
                    path: `/projects/${category}/${project.id}`,
                    image: project.thumbnail_url || undefined,
                })),
            },
            `/projects/${category}`
        );
    }, [
        category,
        projects,
        loadedCategory,
        loading,
        error,
        manageSeo,
        language,
    ]);

    const filteredProjects = projects.filter((project) => {
        const query = normalizeSearchText(searchQuery);
        const projectName = normalizeSearchText(
            getLocalizedProjectTitle(project, language)
        );

        return projectName.includes(query);
    });

    useEffect(() => {
        const cards = document.querySelectorAll<HTMLElement>(
            ".projects-page-axiom .projects-list-card"
        );

        if (!cards.length) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (
            reducedMotion ||
            !("IntersectionObserver" in window)
        ) {
            cards.forEach((card) => {
                card.classList.add("is-visible");
            });

            return;
        }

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

        cards.forEach((card) => observer.observe(card));

        return () => observer.disconnect();
    }, [filteredProjects, category, language]);

    useEffect(() => {
        const productId = product?.id;

        if (category !== "pbg-slf" || productId == null) {
            return;
        }

        let active = true;

        async function loadPbgHero() {
            try {
                const priceListResponse = await getPriceList();

                const pbgProduct =
                    priceListResponse.building_price_lists.find(
                        (item) =>
                            Number(item.id) === Number(productId)
                    );

                const heroUrl = getCmsMediaUrl(
                    pbgProduct?.hero_image
                );

                if (active && heroUrl) {
                    setProjectHeroImage(heroUrl);
                }
            } catch (error) {
                if (active) {
                    console.error(
                        "Failed to load PBG hero image:",
                        error
                    );
                }
            }
        }

        loadPbgHero();

        return () => {
            active = false;
        };
    }, [category, product?.id]);

    if (loading) {
        return (
            <ProjectLoading
                title={localizedCategoryTitle}
            />
        );
    }

    if (error) {
        return (
            <ProjectError
                message={error}
                title={localizedCategoryTitle}
            />
        );
    }

    if (categoryConfig === null) {
        return (
            <ProjectError
                message="categoryNotFound"
            />
        );
    }

    const heroImage = projectHeroImage;

    const isPbgCategory = category === "pbg-slf";

    return (
        <MainLayout page="works" headerOverlay>
            <ProjectsHero
                image={heroImage}
                title={localizedCategoryTitle}
            />

            <div className="projects-page projects-page-axiom">
                <section className="projects-listing page-width">

                    {/* PAGE HEADING */}

                    <div className="projects-listing-heading">
                        <p className="section-kicker">
                            {t("portfolioLabel")} /{" "}
                            {localizedCategoryTitle?.toUpperCase()}
                        </p>
                        <h2>{t("ourProjects")}</h2>

                        <p className="projects-listing-description">
                            {language === "en"
                                ? (product as (ApiProduct & { descriptions_en?: string | null }) | null)?.descriptions_en
                                    || product?.descriptions
                                    || "Explore our completed projects."
                                : product?.descriptions
                                    || "Jelajahi proyek yang telah kami selesaikan."}
                        </p>

                        <span className="projects-count">
                            {projects.length} {t("completedProjects")}
                        </span>
                    </div>

                    {/* PROJECT SEARCH */}
                    <div className="projects-search-wrapper">
                        <div className="projects-search-box">
                            <Search size={19} className="projects-search-icon" />

                            <input
                                type="search"
                                className="projects-search-input"
                                placeholder={t("searchProjectPlaceholder")}
                                value={searchQuery}
                                maxLength={100}
                                autoComplete="off"
                                spellCheck={false}
                                aria-label={t("searchProjectLabel")}
                                onChange={(event) => {
                                    setSearchQuery(event.target.value.slice(0, 100));
                                }}
                            />

                            {searchQuery.length > 0 && (
                                <button
                                    type="button"
                                    className="projects-search-clear"
                                    onClick={() => setSearchQuery("")}
                                    aria-label={t("clearSearch")}
                                >
                                    <X size={17} />
                                </button>
                            )}
                        </div>

                        <span className="projects-search-result">
                            {filteredProjects.length} / {projects.length}{" "}
                            {t("completedProjects")}
                        </span>
                    </div>

                    {/* PROJECT GRID */}

                    {filteredProjects.length > 0 ? (
                        <div
                            className={
                                `projects-list-grid ${
                                    isPbgCategory
                                        ? "projects-list-grid-pbg"
                                        : "projects-list-grid-standard"
                                }`
                            }
                        >
                            {filteredProjects.map((project, index) => {
                                const isPbgProject =
                                    project.is_pbg === true;

                                const workArea = formatWorkArea(
                                    project.work_area
                                );

                                return (
                                    <Link
                                        to={`/projects/${category}/${project.id}`}
                                        className={
                                            `projects-list-card ${
                                                isPbgProject
                                                    ? "projects-list-card-pbg"
                                                    : ""
                                            }`
                                        }
                                        key={project.id}
                                        style={{
                                            animationDelay: `${Math.min(index * 100, 700)}ms`,
                                        }}
                                    >

                                        {/* IMAGE / LOGO */}

                                        <div
                                            className={
                                                `projects-list-image ${
                                                    isPbgProject
                                                        ? "projects-list-image-pbg"
                                                        : ""
                                                }`
                                            }
                                        >
                                            {project.thumbnail_url ? (
                                                <img
                                                    src={project.thumbnail_url}
                                                    alt={getLocalizedProjectTitle(project, language)}
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            ) : (
                                                <div className="projects-list-placeholder" />
                                            )}

                                            <span className="projects-list-overlay">
                                                <ArrowUpRight size={25} />
                                            </span>
                                        </div>

                                        {/* PROJECT INFORMATION */}

                                        <div className="projects-list-meta">
                                            <span>
                                                {String(index + 1).padStart(2, "0")}
                                            </span>

                                            <h2>{getLocalizedProjectTitle(project, language)}</h2>

                                            {!isPbgProject && getLocalizedProjectDescription(project, language)?.trim() && (
                                                <p className="projects-list-excerpt">
                                                    {getLocalizedProjectDescription(project, language)?.trim()}
                                                </p>
                                            )}

                                            {isPbgProject && workArea && (
                                                <p className="project-modal-description">
                                                    {t("buildingAreaLabel")}{" "}
                                                    {workArea} m²
                                                </p>
                                            )}

                                            <ArrowUpRight
                                                size={17}
                                                className="projects-list-arrow"
                                            />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="projects-empty">
                            {searchQuery.trim() ? (
                                <>
                                    {t("noSearchResults")} "{searchQuery}".

                                    <button
                                        type="button"
                                        className="projects-search-reset"
                                        onClick={() => setSearchQuery("")}
                                    >
                                        {t("clearSearchAction")}
                                    </button>
                                </>
                            ) : (
                                t("noProjectsAvailable")
                            )}
                        </div>
                    )}

                </section>
            </div>
        </MainLayout>
    );
}

export function ProjectDetail({
    initialData,
}: {
    initialData?: ProjectsInitialData;
}) {
    const { t, language } = useLanguage();
    const {
        category,
        projectId,
    } = useParams();

    const location = useLocation();

    const navigate = useNavigate();

    const categoryConfig = isCategorySlug(category)
        ? projectCategories[category]
        : null;
    
    const initialCategoryData =
        initialData && isCategorySlug(category)
            ? prepareProjectsCategoryData(
                category,
                initialData
            )
            : null;

    const initialProject =
        initialCategoryData && projectId &&
        /^\d+$/.test(projectId)
            ? initialCategoryData.projects.find(
                (item) =>
                    Number(item.id) === Number(projectId)
            ) ?? null
            : null;

    const [project, setProject] =
        useState<ProjectData | null>(
            initialProject
        );

    const [loading, setLoading] = useState(!initialData);

    const [error, setError] =
        useState<string | null>(
            initialData && !initialProject
                ? "projectNotFound"
                : null
        );

    useEffect(() => {
        const hasValidProject = Boolean(
            project &&
            categoryConfig &&
            projectId &&
            /^\d+$/.test(projectId) &&
            Number(project.id) === Number(projectId)
        );

        const localizedCategoryTitle = isCategorySlug(category)
            ? getLocalizedCategoryTitle(category, t)
            : (language === "en" ? "Projects" : "Proyek");
        const localizedTitle = project
            ? getLocalizedProjectTitle(project, language)
            : localizedCategoryTitle;
        const rawDescription = project
            ? getLocalizedProjectDescription(project, language)?.trim()
            : undefined;

        updatePageSeo({
            title: project && categoryConfig
                ? `${localizedTitle} | ${localizedCategoryTitle} ${language === "en" ? "Projects" : "Proyek"} | AR4N Group`
                : `${localizedCategoryTitle} | AR4N Group`,

            description: rawDescription
                ? rawDescription.replace(/\s+/g, " ").slice(0, 160)
                : language === "en"
                    ? `View project details for ${localizedCategoryTitle.toLowerCase()} projects by AR4N Group.`
                    : `Lihat detail proyek ${localizedCategoryTitle.toLowerCase()} AR4N Group.`,

            path:
                category && projectId
                    ? `/projects/${category}/${projectId}`
                    : "/projects",

            robots: hasValidProject
                ? "index,follow"
                : "noindex,follow",

            image: project?.thumbnail_url || undefined,

            imageAlt: project
                ? `${localizedTitle} - AR4N Group`
                : undefined,

            breadcrumbs:
                hasValidProject && project && categoryConfig
                    ? [
                        {
                            name: t("home"),
                            path: "/",
                        },
                        {
                            name: `${localizedCategoryTitle} ${language === "en" ? "Projects" : "Proyek"}`,
                            path: `/projects/${category}`,
                        },
                        {
                            name: localizedTitle,
                            path: `/projects/${category}/${projectId}`,
                        },
                    ]
                    : [],
        });
    }, [category, projectId, project, categoryConfig, language]);

    useEffect(() => {
        if (initialData) {
            const prepared =
                isCategorySlug(category)
                    ? prepareProjectsCategoryData(
                        category,
                        initialData
                    )
                    : null;

            const selectedProject =
                prepared &&
                projectId &&
                /^\d+$/.test(projectId)
                    ? prepared.projects.find(
                        (item) =>
                            Number(item.id) === Number(projectId)
                    ) ?? null
                    : null;

            setProject(selectedProject);

            setError(
                selectedProject
                    ? null
                    : "projectNotFound"
            );

            setLoading(false);

            return;
        }

        let active = true;

        async function loadProjectDetail() {
            if (
                !isCategorySlug(category) ||
                !projectId ||
                !/^\d+$/.test(projectId)
            ) {
                setProject(null);
                setLoading(false);
                setError("projectNotFound");
                return;
            }

            const config = projectCategories[category];

            try {
                setLoading(true);
                setError(null);
                setProject(null);

                const [
                    productsResponse,
                    projectsResponse,
                ] = await Promise.all([
                    getProducts(),
                    getProjects(),
                ]);

                if (!active) return;

                const selectedProduct = findProductByCategory(
                    productsResponse,
                    category,
                    config
                );

                if (!selectedProduct) {
                    throw new Error("projectDataUnavailable");
                }

                const categoryProjects =
                    normalizeProjectsByCategory(
                        projectsResponse as ApiProjectsResponseWithPbg,
                        selectedProduct.id,
                        category
                    );

                const selectedProject =
                    categoryProjects.find(
                        (item) =>
                            Number(item.id) === Number(projectId)
                    ) ?? null;

                if (!selectedProject) {
                    throw new Error("projectNotFound");
                }

                if (!active) return;

                setProject(selectedProject);
                setError(null);

            } catch (reason) {
                if (!active) return;

                console.error(
                    "Failed to load project detail:",
                    reason
                );

                setProject(null);

                setError(
                    reason instanceof Error &&
                    reason.message === "projectNotFound"
                        ? "projectNotFound"
                        : "projectDataUnavailable"
                );

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadProjectDetail();

        return () => {
            active = false;
        };
    }, [category, projectId, initialData]);

    const closeModal = () => {
        if  (location.state?.from === "home") {
            navigate("/", {replace: true });
            return;
        }
        if (isCategorySlug(category)) {
            navigate(`/projects/${category}`);
        } else {
            navigate("/projects");
        }
    };

    if (loading) {
        return (
            <>
                <Projects
                    manageSeo={false}
                    initialData={initialData}
                />

                <div className="project-modal">
                    <div className="project-modal-inner">
                        <div className="project-modal-content">
                            <div className="project-modal-placeholder">
                                <span className="projects-spinner" />

                                <p>{t("loadingProjectDetail")}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    if (error || !project || !categoryConfig) {
        return (
            <>
                <Projects
                    manageSeo={false}
                    initialData={initialData}
                />

                <div
                    className="project-modal"
                    role="dialog"
                    aria-modal="true"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="project-modal-inner">
                        <button
                            className="modal-close"
                            onClick={closeModal}
                            aria-label={t("closePopup")}
                        >
                            <X size={24} />
                        </button>

                        <div className="project-modal-content">
                            <h2>{t("projectNotFound")}</h2>
                            <p>{error === "projectNotFound"
                                ? t("projectNotFound")
                                : t("projectDataUnavailable")}
                            </p>

                            <button
                                className="project-modal-back"
                                onClick={closeModal}
                            >
                                <ArrowLeft size={16} />
                                {t("backToProjects")}
                            </button>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <Projects
                manageSeo={false}
                initialData={initialData}
            />

            <ProjectModal
                project={project}
                categoryTitle={
                    isCategorySlug(category)
                        ? getLocalizedCategoryTitle(category, t)
                        : t("ourProjects")
                }
                onClose={closeModal}
            />
        </>
    );
}

type GalleryTileLayout = {
    columns: number;
    rows: number;
};

const PROJECT_GALLERY_LAYOUTS: Record<
    number,
    GalleryTileLayout[]
> = {
    1: [
        { columns: 12, rows: 3 },
    ],

    2: [
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
    ],

    3: [
        { columns: 7, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 12, rows: 2 },
    ],

    4: [
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
    ],

    5: [
        { columns: 7, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 7, rows: 2 },
        { columns: 12, rows: 2 },
    ],

    6: [
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
        { columns: 6, rows: 2 },
    ],

    7: [
        { columns: 7, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 7, rows: 2 },
        { columns: 4, rows: 2 },
        { columns: 4, rows: 2 },
        { columns: 4, rows: 2 },
    ],

    8: [
        { columns: 5, rows: 3 },
        { columns: 4, rows: 2 },
        { columns: 3, rows: 2 },
        { columns: 4, rows: 2 },
        { columns: 3, rows: 2 },
        { columns: 5, rows: 2 },
        { columns: 7, rows: 3 },
        { columns: 5, rows: 2 },
    ],
};

function getProjectGalleryLayout(
    count: number
): GalleryTileLayout[] {
    const result: GalleryTileLayout[] = [];

    for (let start = 0; start < count; start += 8) {
        const groupCount = Math.min(8, count - start);

        result.push(
            ...PROJECT_GALLERY_LAYOUTS[groupCount]
        );
    }

    return result;
}

export function ProjectModal({
    project,
    categoryTitle,
    onClose,
    backLabel,
}: {
    project: ProjectModalData;
    categoryTitle: string;
    onClose: () => void;
    backLabel?: string;
}) {
    const { t, language } = useLanguage();

    const projectBackLabel =
        backLabel ?? t("backToProjects");
    
    const [lightboxIndex, setLightboxIndex] =
        useState<number | null>(null);

    const isPbgProject = project.is_pbg === true;
    const localizedProjectTitle = getLocalizedProjectTitle(project, language);
    const localizedProjectDescription = getLocalizedProjectDescription(project, language);

    const sortedImages = [...project.images]
        .filter((image) => image.image_url)
        .sort((a, b) => a.sort_order - b.sort_order)
        .slice(0, 20);

    const mainImage =
        project.thumbnail_url ||
        sortedImages[0]?.image_url ||
        null;

    const galleryImages = isPbgProject
        ? []
        : sortedImages.filter(
              (image) => image.image_url !== mainImage
          );

    const galleryLayout = getProjectGalleryLayout(
        galleryImages.length
    );

    const mainImagePath =
    project.thumbnail_path ||
    sortedImages.find(
        (image) => image.image_url === mainImage
    )?.image_path ||
    null;

    const galleryLightboxOffset =
        !isPbgProject && mainImage ? 1 : 0;

    const lightboxImages = [
        ...(!isPbgProject && mainImage
            ? [
                {
                    src: getCmsMediaUrl(mainImagePath) ?? mainImage,
                    alt: `${localizedProjectTitle} - ${language === "en" ? "Featured Photo" : "Foto utama"}`,
                },
            ]
            : []),

        ...galleryImages.map((image, index) => ({
            src: getCmsMediaUrl(image.image_path) ?? image.image_url,
            alt: `${localizedProjectTitle} - ${language === "en" ? "Photo" : "Foto"} ${index + 2}`,
        })),
    ];

    const activeLightboxImage =
    lightboxIndex !== null
        ? lightboxImages[lightboxIndex] ?? null
        : null;

    const workArea = formatWorkArea(project.work_area);

    // Lock background scrolling while the modal is open.
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    // Keyboard navigation for image preview.
    useEffect(() => {
        const handleKeyboard = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                if (lightboxIndex !== null) {
                    setLightboxIndex(null);
                } else {
                    onClose();
                }

                return;
            }

            if (
                lightboxIndex === null ||
                lightboxImages.length <= 1
            ) {
                return;
            }

            if (event.key === "ArrowRight") {
                event.preventDefault();

                setLightboxIndex(
                    (lightboxIndex + 1) % lightboxImages.length
                );
            }

            if (event.key === "ArrowLeft") {
                event.preventDefault();

                setLightboxIndex(
                    (lightboxIndex - 1 + lightboxImages.length) %
                        lightboxImages.length
                );
            }
        };

        window.addEventListener("keydown", handleKeyboard);

        return () => {
            window.removeEventListener("keydown", handleKeyboard);
        };
    }, [lightboxIndex, lightboxImages.length, onClose]);


    const showPreviousImage = () => {
        setLightboxIndex((current) => {
            if (current === null || lightboxImages.length <= 1) {
                return current;
            }

            return (
                current - 1 + lightboxImages.length
            ) % lightboxImages.length;
        });
    };

    const showNextImage = () => {
        setLightboxIndex((current) => {
            if (current === null || lightboxImages.length <= 1) {
                return current;
            }

            return (current + 1) % lightboxImages.length;
        });
    };

    const canZoomMainImage =
       !isPbgProject && Boolean(mainImage);

    return (
        <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${categoryTitle} - ${localizedProjectTitle}`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="project-modal-inner">
                <button
                    type="button"
                    className="project-modal-back"
                    onClick={onClose}
                >
                    <ArrowLeft size={16} />
                    {projectBackLabel}
                </button>

                <div className="project-modal-content">
                    {/* PROJECT HEADER */}
                    <div className="project-modal-hero">
                        <div className="project-modal-information">
                            <p className="project-modal-kicker">
                                {isPbgProject
                                    ? t("companyProjectInfo")
                                    : t("projectDetailLabel")}
                            </p>

                            <h2>{localizedProjectTitle}</h2>

                            {isPbgProject && workArea && (
                                <p className="project-modal-area">
                                    {t("buildingAreaLabel")}{" "}
                                    <strong>{workArea} m²</strong>
                                </p>
                            )}

                            {localizedProjectDescription?.trim() && (
                                <p className="project-modal-description">
                                    {localizedProjectDescription.trim()}
                                </p>
                            )}
                        </div>

                        {/* FEATURED IMAGE */}
                        <div
                            className={`project-modal-featured ${
                                isPbgProject ? "is-pbg" : ""
                            } ${canZoomMainImage ? "is-zoomable" : ""}`}
                            role={canZoomMainImage ? "button" : undefined}
                            tabIndex={canZoomMainImage ? 0 : undefined}
                            aria-label={
                                canZoomMainImage
                                    ? `${t("enlargeMainPhoto")} ${localizedProjectTitle}`
                                    : undefined
                            }
                            onClick={() => {
                                if (canZoomMainImage) {
                                    setLightboxIndex(0);
                                }
                            }}
                            onKeyDown={(event) => {
                                if (
                                    canZoomMainImage &&
                                    (event.key === "Enter" || event.key === " ")
                                ) {
                                    event.preventDefault();
                                    setLightboxIndex(0);
                                }
                            }}
                        >
                            {mainImage ? (
                                <img
                                    src={mainImage}
                                    alt={localizedProjectTitle}
                                />
                            ) : (
                                <div className="project-modal-placeholder">
                                    {t("imageUnavailable")}
                                </div>
                            )}

                            {!isPbgProject && (
                                <>
                                    <span className="project-modal-featured-number">
                                        01
                                    </span>

                                    <div className="project-modal-featured-overlay">
                                        <span>{t("selectedProject")}</span>
                                        <strong>{localizedProjectTitle}</strong>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* PROJECT GALLERY */}
                    {!isPbgProject && (
                        <section className="project-modal-gallery">
                            <div className="project-modal-gallery-heading">
                                <div>
                                    <p>{t("projectDocumentation")}</p>
                                    <h3>{t("projectGallery")}</h3>
                                </div>

                                <span>
                                    {galleryImages.length} {t("photos")}
                                </span>
                            </div>

                            {galleryImages.length > 0 ? (
                                <div className="project-modal-gallery-grid"> 
                                    {galleryImages.map((image, index) => {
                                        const tile = galleryLayout[index];

                                        const photoNumber =
                                            index + galleryLightboxOffset + 1;

                                        return (
                                            <figure
                                                className="project-modal-gallery-item"
                                                key={image.id}
                                                role="button"
                                                tabIndex={0}
                                                aria-label={`${t("enlargePhoto")} ${photoNumber}`}
                                                style={{
                                                    gridColumn: `span ${tile.columns}`,
                                                    gridRow: `span ${tile.rows}`,
                                                    animationDelay: `${Math.min(index * 70, 700)}ms`,
                                                }}
                                                onClick={() =>
                                                    setLightboxIndex(index + galleryLightboxOffset)
                                                }
                                                onKeyDown={(event) => {
                                                    if (
                                                        event.key === "Enter" ||
                                                        event.key === " "
                                                    ) {
                                                        event.preventDefault();
                                                        setLightboxIndex(index + galleryLightboxOffset);
                                                    }
                                                }}
                                            >
                                                <img
                                                    src={image.image_url}
                                                    alt={`${localizedProjectTitle} - ${language === "en" ? "Photo" : "Foto"} ${photoNumber}`}
                                                    loading="lazy"
                                                    decoding="async"
                                                />

                                                <figcaption>
                                                    <span>
                                                        {String(photoNumber).padStart(2, "0")}
                                                    </span>
                                                    <ArrowUpRight size={17} />
                                                </figcaption>
                                            </figure>
                                        );
                                    })}

                                </div>
                            ) : (
                                <div className="project-modal-gallery-empty">
                                    {t("galleryNoAdditionalPhotos")}
                                </div>
                            )}
                        </section>
                    )}

                    {/* FOOTER */}
                    <div className="project-modal-footer">
                        <button
                            type="button"
                            className="project-modal-back"
                            onClick={onClose}
                        >
                            <ArrowLeft size={16} />
                            {projectBackLabel}
                        </button>
                    </div>
                </div>
            </div>

            {/* IMAGE LIGHTBOX */}
            {activeLightboxImage && (
                <div
                    className="project-image-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t("previewProjectPhoto")}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setLightboxIndex(null);
                        }
                    }}
                >
                    <button
                        type="button"
                        className="project-image-lightbox-close"
                        onClick={() => setLightboxIndex(null)}
                        aria-label={t("closePhotoPreview")}
                    >
                        <X size={23} />
                    </button>

                    {lightboxImages.length > 1 && (
                        <>
                            <button
                                type="button"
                                className="project-image-lightbox-nav prev"
                                onClick={showPreviousImage}
                                aria-label={t("previousPhoto")}
                            >
                                <ChevronLeft size={30} />
                            </button>

                            <button
                                type="button"
                                className="project-image-lightbox-nav next"
                                onClick={showNextImage}
                                aria-label={t("nextPhoto")}
                            >
                                <ChevronRight size={30} />
                            </button>
                        </>
                    )}

                    <figure className="project-image-lightbox-content">
                        <img
                            src={activeLightboxImage.src}
                            alt={activeLightboxImage.alt}
                        />

                        <figcaption>
                            {activeLightboxImage.alt}

                            <span>
                                {(lightboxIndex ?? 0) + 1} /{" "}
                                {lightboxImages.length}
                            </span>
                        </figcaption>
                    </figure>
                </div>
            )}
        </div>
    );
}


