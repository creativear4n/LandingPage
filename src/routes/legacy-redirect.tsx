import { Navigate, useLocation } from "react-router";

const redirects: Record<string, string> = {
    "/products": "/products/design",
    "/projects": "/projects/design",
    "/desain": "/products/design",
    "/building": "/products/buildings",
    "/pbg-slf": "/products/pbg-slf",
    "/works": "/projects/design",
};

export default function LegacyRedirect() {
    const location = useLocation();

    const currentPath =
        location.pathname.replace(/\/+$/, "") || "/";

    const destination = redirects[currentPath] || "/";

    return (
        <Navigate
            to={destination}
            replace
        />
    );
}