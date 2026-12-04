import {
    type RouteConfig,
    index,
    route,
} from "@react-router/dev/routes";

export default [
    // Home
    index("routes/home.tsx"),

    // About
    route("about", "routes/about.tsx"),

    // Products
    route("products", "routes/legacy-redirect.tsx", {
        id: "legacy-products-root",
    }),

    route("products/:slug", "routes/products.tsx"),

    // Projects
    route("projects", "routes/legacy-redirect.tsx", {
        id: "legacy-projects-root",
    }),

    route(
        "projects/:category/:projectId",
        "routes/project-detail.tsx"
    ),

    route("projects/:category", "routes/projects.tsx"),

    // Legacy URL
    route("desain", "routes/legacy-redirect.tsx", {
        id: "legacy-desain",
    }),

    route("building", "routes/legacy-redirect.tsx", {
        id: "legacy-building",
    }),

    route("pbg-slf", "routes/legacy-redirect.tsx", {
        id: "legacy-pbg-slf",
    }),

    route("works", "routes/legacy-redirect.tsx", {
        id: "legacy-works",
    }),

    // Unknown URL
    route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;
