import {
    useLoaderData,
    type LoaderFunctionArgs,
    type MetaFunction,
} from "react-router";

import {
    ProjectDetail,
    isCategorySlug,
    projectCategories,
    findProductByCategory,
    normalizeProjectsByCategory,
} from "../pages/Projects";

import {
    getProducts,
    getProjects,
} from "../services/api";

import type {
    ApiProjectsResponse,
} from "../types";

import {
    createRouteMeta,
    createBreadcrumbSchema,
} from "../utils/route-meta";

import StructuredData from "../components/seo/StructuredData";
import NotFoundPage from "../components/seo/NotFoundPage";

type ProjectsApiResponseWithPbg =
    ApiProjectsResponse & {
        pbg_projects?: Array<{
            id: number;
            id_product?: number | null;
            company_name: string;
            logo_path: string | null;
            product?: {
                id: number;
            } | null;
        }>;
    };

export async function loader({
    params,
}: LoaderFunctionArgs) {
    const category = params.category;
    const projectId = params.projectId;

    if (
        !isCategorySlug(category) ||
        !projectId ||
        !/^\d+$/.test(projectId)
    ) {
        throw new Response("Project tidak ditemukan", {
            status: 404,
        });
    }

    const [
        products,
        projects,
    ] = await Promise.all([
        getProducts(),
        getProjects(),
    ]);

    const product = findProductByCategory(
        products,
        category,
        projectCategories[category]
    );

    if (!product) {
        throw new Response("Kategori tidak ditemukan", {
            status: 404,
        });
    }

    const categoryProjects =
        normalizeProjectsByCategory(
            projects as ProjectsApiResponseWithPbg,
            product.id,
            category
        );

    const selectedProject = categoryProjects.find(
        (item) =>
            Number(item.id) === Number(projectId)
    );

    if (!selectedProject) {
        throw new Response("Project tidak ditemukan", {
            status: 404,
        });
    }

    return {
        category,
        projectId,
        products,
        projects,

        seoProject: {
            title: selectedProject.title,
            description:
                selectedProject.description?.trim() || "",
            image: selectedProject.thumbnail_url,
        },
    };
}

export const meta: MetaFunction<typeof loader> = ({
    loaderData,
}) => {
    if (!loaderData) {
        return createRouteMeta({
            title: "404 | Project Tidak Ditemukan - AR4N Group",
            description: "Project yang Anda cari tidak ditemukan.",
            path: "/404",
            robots: "noindex,follow",
        });
    }

    const { category, projectId, seoProject } =
        loaderData;

    const categoryTitle =
        projectCategories[category].title;

    const description = seoProject.description
        .replace(/\s+/g, " ")
        .slice(0, 160) ||
        `Lihat detail proyek ${categoryTitle.toLowerCase()} AR4N Group.`;

    const title =
        `${seoProject.title} | ${categoryTitle} Projects | AR4N Group`;

    return createRouteMeta({
        title,
        description,
        path: `/projects/${category}/${projectId}`,
        image: seoProject.image || undefined,
    });
};

export default function ProjectDetailRoute() {
    const data = useLoaderData<typeof loader>();

    const breadcrumb = createBreadcrumbSchema([
        {
            name: "Home",
            path: "/",
        },
        {
            name: `${projectCategories[data.category].title} Projects`,
            path: `/projects/${data.category}`,
        },
        {
            name: data.seoProject.title,
            path: `/projects/${data.category}/${data.projectId}`,
        },
    ]);

    return (
        <>
            <StructuredData data={breadcrumb} />

            <ProjectDetail
                key={`${data.category}/${data.projectId}`}
                initialData={{
                    products: data.products,
                    projects: data.projects,
                }}
            />
        </>
    );
}

export function ErrorBoundary() {
    return <NotFoundPage />;
}