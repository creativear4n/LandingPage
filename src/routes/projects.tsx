import {
    useLoaderData,
    type LoaderFunctionArgs,
    type MetaFunction,
} from "react-router";

import Projects, {
    isCategorySlug,
    projectCategories,
    projectSeo,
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

import { createRouteMeta, getAbsoluteSeoUrl } from "../utils/route-meta";
import StructuredData from "../components/seo/StructuredData";
import NotFoundPage from "../components/seo/NotFoundPage";

type ProjectsApiResponseWithPbg =
    ApiProjectsResponse & {
        pbg_projects?: Array<{
            id: number;
            id_product?: number | null;
            company_name: string;
            company_name_en?: string | null;
            work_area: number | string | null;
            description: string | null;
            description_en?: string | null;
            logo_path: string | null;
            sort_order?: number;
            product?: {
                id: number;
                name_product: string;
            } | null;
        }>;

        project_hero_images?: Array<{
            id_product: number;
            hero_image: string | null;
            hero_image_url?: string | null;
        }>;
    };
    
export async function loader({
    params,
}: LoaderFunctionArgs) {
    const category = params.category;

    if (!isCategorySlug(category)) {
        throw new Response("Kategori proyek tidak ditemukan", {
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
        throw new Response("Kategori proyek tidak ditemukan", {
            status: 404,
        });
    }

    const normalizedProjects =
        normalizeProjectsByCategory(
            projects as ProjectsApiResponseWithPbg,
            product.id,
            category
        );

    return {
        category,
        products,
        projects,

        collection: {
            name: `${projectCategories[category].title} Projects`,
            description: projectSeo[category].description,

            items: normalizedProjects.map((project) => ({
                name: project.title,
                path:
                    `/projects/${category}/${project.id}`,
                image: project.thumbnail_url,
            })),
        },
    };
}

export const meta: MetaFunction<typeof loader> = ({
    loaderData,
}) => {
    if (!loaderData) {
        return createRouteMeta({
            title: "404 | Projects Tidak Ditemukan - AR4N Group",
            description: "Kategori proyek tidak ditemukan.",
            path: "/404",
            robots: "noindex,follow",
        });
    }

    const seo = projectSeo[loaderData.category];

    return createRouteMeta({
        title: seo.title,
        description: seo.description,
        path: `/projects/${loaderData.category}`,
    });
};

export default function ProjectsRoute() {
    const data = useLoaderData<typeof loader>();

    const collectionUrl = getAbsoluteSeoUrl(
        `/projects/${data.category}`
    );

    return (
        <>
            <StructuredData
                data={{
                    "@context": "https://schema.org",
                    "@type": "CollectionPage",
                    "@id": `${collectionUrl}#collection`,
                    name: data.collection.name,
                    description: data.collection.description,
                    url: collectionUrl,
                    mainEntity: {
                        "@type": "ItemList",
                        itemListOrder:
                            "https://schema.org/ItemListOrderAscending",
                        numberOfItems:
                            data.collection.items.length,
                        itemListElement:
                            data.collection.items.map(
                                (item, index) => ({
                                    "@type": "ListItem",
                                    position: index + 1,
                                    name: item.name,
                                    item: {
                                        "@type": "WebPage",
                                        name: item.name,
                                        url: getAbsoluteSeoUrl(
                                            item.path
                                        ),
                                        ...(item.image
                                            ? {
                                                  primaryImageOfPage:
                                                      item.image,
                                              }
                                            : {}),
                                    },
                                })
                            ),
                    },
                }}
            />

            <Projects
                key={data.category}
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