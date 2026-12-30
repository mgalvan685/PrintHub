import TacticalButton from "../TacticalButton";
import type { ProjectLookupDto } from "../../types/project";

interface Props {
    projects: ProjectLookupDto[];
    selectedProjectId: number | null;
    onSelect: (id: number | null) => void;
    onAdd: () => void;
}

export default function ProjectSelector({
    projects,
    selectedProjectId,
    onSelect,
    onAdd
}: Props) {
    return (
        <div className="flex items-center gap-3">

            <select
                value={selectedProjectId ?? ""}
                onChange={(e) =>
                    onSelect(
                        e.target.value
                            ? Number(e.target.value)
                            : null
                    )
                }
                className="bg-slate-800 p-3 rounded flex-1"
            >
                <option value="">
                    Select a project
                </option>

                {projects.map(project => (
                    <option
                        key={project.id}
                        value={project.id}
                    >
                        {project.name}
                    </option>
                ))}
            </select>

            <TacticalButton
                onClick={onAdd}
                title="Add Project"
            >
               [ + ]
            </TacticalButton>

        </div>
    );
}