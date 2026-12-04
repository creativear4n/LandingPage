import { useLoaderData } from "react-router";
import { createRouteMeta } from "../utils/route-meta";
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
    return createRouteMeta({
        title:
            "AR4N Group | Jasa Arsitek, Interior & Design Build Cirebon",
        description:
            "AR4N Group melayani jasa arsitektur, desain interior, design & build, konstruksi, serta pendampingan pengurusan PBG dan SLF di Cirebon.",
        path: "/",
        image: "/assets/thumbnail1.png",
    });
}

export default function HomeRoute() {
    const initialData = useLoaderData<typeof loader>();

    return (
        <Home initialData={initialData} />
    );
}
