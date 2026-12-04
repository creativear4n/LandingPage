import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";
import process from "node:process";

const env = loadEnv(
    "production",
    process.cwd(),
    "VITE_"
);

const API_BASE_URL = (
    env.VITE_API_BASE_URL || "/api/v1"
).replace(/\/+$/, "");

const SSR_ORIGIN = (
    env.VITE_SSR_ORIGIN || "https://ar4n.com"
).replace(/\/+$/, "");

function getApiUrl(endpoint: string): string {
    const path = `${API_BASE_URL}/${endpoint}`;

    if (/^https?:\/\//i.test(API_BASE_URL)) {
        return path;
    }

    return new URL(
        path,
        `${SSR_ORIGIN}/`
    ).toString();
}

type ApiEnvelope<T> = {
    success: boolean;
    data: T;
    message?: string;
};

type ProductItem = {
    id: number;
    name_product: string;
};

type ProjectItem = {
    id: number;
    id_product?: number | null;
    product?: {
        id: number;
    } | null;
};

type ProjectsResponse = {
    projects?: ProjectItem[];
    pbg_projects?: ProjectItem[];
};

async function getApiData<T>(
    endpoint: string
): Promise<T> {
    const response = await fetch(
        getApiUrl(endpoint),
        {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            `Prerender API ${endpoint} gagal: HTTP ${response.status}`
        );
    }

    const result =
        await response.json() as ApiEnvelope<T>;

    if (!result.success) {
        throw new Error(
            result.message ||
            `Prerender API ${endpoint} tidak berhasil`
        );
    }

    return result.data;
}

function normalizeProductName(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}

function findProduct(
    products: ProductItem[],
    slug: string
): ProductItem | undefined {
    return products.find((product) => {
        const name = normalizeProductName(
            product.name_product
        );

        if (slug === "design") {
            return name === "design" || name === "desain";
        }

        if (slug === "buildings") {
            return name === "building" || name === "buildings";
        }

        const compactName = name.replace(
            /[^a-z0-9]/g,
            ""
        );

        return (
            compactName.includes("pbg") &&
            compactName.includes("slf")
        );
    });
}

function getProjectProductId(
    project: ProjectItem
): number | null {
    const value =
        project.id_product ?? project.product?.id;

    if (value === null || value === undefined) {
        return null;
    }

    const id = Number(value);

    return Number.isFinite(id) ? id : null;
}

export default {
    appDirectory: "src",
    buildDirectory: "dist",

    // Tetap memakai static prerender, bukan runtime SSR.
    ssr: false,

    async prerender() {
        const categories = [
            "design",
            "buildings",
            "pbg-slf",
        ];

        const [
            products,
            projectsResponse,
        ] = await Promise.all([
            getApiData<ProductItem[]>("products"),
            getApiData<ProjectsResponse>("projects"),
        ]);

        const paths = [
            "/",
            "/about",
        ];

        for (const category of categories) {
            const product = findProduct(
                products,
                category
            );

            if (!product) {
                throw new Error(
                    `Prerender dihentikan: produk ${category} tidak ditemukan di CMS/API.`
                );
            }

            paths.push(
                `/products/${category}`,
                `/projects/${category}`
            );

            const projectList =
                category === "pbg-slf"
                    ? projectsResponse.pbg_projects ?? []
                    : projectsResponse.projects ?? [];

            const relatedProjects = projectList.filter(
                (project) =>
                    getProjectProductId(project) ===
                    Number(product.id)
            );

            for (const project of relatedProjects) {
                paths.push(
                    `/projects/${category}/${project.id}`
                );
            }
        }

        return [...new Set(paths)];
    },
} satisfies Config;