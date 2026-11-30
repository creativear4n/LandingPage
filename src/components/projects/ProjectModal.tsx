import { useEffect } from "react";
import { X } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import type { Project } from "../../types";

interface ProjectModalProps {
    project: Project;
    onClose: () => void;
}

type LocalizedProject = Project & {
    title_en?: string | null;
    description_en?: string | null;
};

export default function ProjectModal({
    project,
    onClose,
}: ProjectModalProps) {
    const { language, t } = useLanguage();
    const localizedProject = project as LocalizedProject;
    const projectTitle = language === "en"
        ? localizedProject.title_en || project.title
        : project.title;
    const projectDescription = language === "en"
        ? localizedProject.description_en || project.description
        : project.description;

    useEffect(() => {
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", closeOnEscape);
        document.body.classList.add("modal-open");

        return () => {
            document.removeEventListener("keydown", closeOnEscape);
            document.body.classList.remove("modal-open");
        };
    }, [onClose]);

    const images = [...(project.images ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
    );

    return (
        <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-label={projectTitle}
            onMouseDown={(event) => {
                if (event.currentTarget === event.target) {
                    onClose();
                }
            }}
        >
            <div className="modal-inner">
                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label={t("closeProjectDetail")}
                >
                    <X size={25} />
                </button>

                <div className="modal-title">
                    <h2>{projectTitle}</h2>
                    <span />
                </div>

                {projectDescription && <p>{projectDescription}</p>}

                <div className="flex flex-col gap-5">
                    {images.map((image) => (
                        <img
                            key={image.id}
                            src={image.image_url}
                            alt={projectTitle}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}
