import { useLoaderData } from "react-router";

import Home from "../pages/Home";
import {
    getDashboard,
    getProjects,
} from "../services/api";

export async function loader() {
    const [dashboard, projects] = await Promise.all([
        getDashboard(),
        getProjects(),
    ]);

    return {
        dashboard,
        projects,
    };
}

export function meta() {
    return [
        {
            tagName: "link",
            rel: "canonical",
            href: "https://ar4n.com/",
        },
        {
            property: "og:url",
            content: "https://ar4n.com/",
        },
    ];
}

export default function HomeRoute() {
    const initialData = useLoaderData<typeof loader>();

    return (
        <Home initialData={initialData} />
    );
}
