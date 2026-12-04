import {
    useLoaderData,
    type LoaderFunctionArgs,
    type MetaFunction,
} from "react-router";

import Products, {
    isProductSlug,
    isMatchingProduct,
    productSeo,
} from "../pages/Products";

import {
    getProducts,
    getProjects,
    getPriceList,
} from "../services/api";

import { createRouteMeta } from "../utils/route-meta";
import StructuredData from "../components/seo/StructuredData";
import NotFoundPage from "../components/seo/NotFoundPage";

export async function loader({
    params,
}: LoaderFunctionArgs) {
    const slug = params.slug;

    if (!isProductSlug(slug)) {
        throw new Response("Product tidak ditemukan", {
            status: 404,
        });
    }

    const [
        products,
        projects,
        priceList,
    ] = await Promise.all([
        getProducts(),
        getProjects(),
        getPriceList(),
    ]);

    const productExists = products.some((item) =>
        isMatchingProduct(item.name_product, slug)
    );

    if (!productExists) {
        throw new Response("Product tidak ditemukan", {
            status: 404,
        });
    }

    return {
        slug,
        products,
        projects,
        priceList,
    };
}

export const meta: MetaFunction<typeof loader> = ({
    loaderData,
}) => {
    if (!loaderData) {
        return createRouteMeta({
            title: "404 | Products Tidak Ditemukan - AR4N Group",
            description: "Kategori layanan tidak ditemukan.",
            path: "/404",
            robots: "noindex,follow",
        });
    }

    const seo = productSeo[loaderData.slug];

    return createRouteMeta({
        title: seo.title,
        description: seo.description,
        path: `/products/${loaderData.slug}`,
    });
};

export default function ProductsRoute() {
    const data = useLoaderData<typeof loader>();

    const seo = productSeo[data.slug];

    return (
        <>
            <StructuredData
                data={{
                    "@context": "https://schema.org",
                    "@type": "Service",
                    "@id": `https://ar4n.com/products/${data.slug}#service`,
                    name: seo.serviceName,
                    serviceType: seo.serviceType,
                    description: seo.description,
                    provider: {
                        "@id": "https://ar4n.com/#organization",
                    },
                    areaServed:
                        "Cirebon, Jawa Barat, Indonesia",
                    url: `https://ar4n.com/products/${data.slug}`,
                }}
            />

            <Products
                key={data.slug}
                initialData={{
                    products: data.products,
                    projects: data.projects,
                    priceList: data.priceList,
                }}
            />
        </>
    );
}

export function ErrorBoundary() {
    return <NotFoundPage />;
}