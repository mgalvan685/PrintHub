import { useState } from "react";
import { useProjectLookup, useProject, useProjectCost } from "../hooks/useProjectsDashboard";
import FilamentsTable from "../components/projects/FilamentsTable";
import MaterialsTable from "../components/projects/MaterialsTable";
import ProjectSelector from "../components/projects/ProjectSelector";
import AddProjectModal from "../components/projects/add-project/AddProjectModal";
import { useAddProject } from "../hooks/useProjectsDashboard";

export default function ProjectsPage() {
    const [selectedProjectId, setSelectedProjectId] =
        useState<number | null>(null);

    const [showAddProject, setShowAddProject] =
        useState(false);

    const lookup = useProjectLookup();
    const addProject = useAddProject(() => {
        void lookup.refetch();
    });

    const project =
        useProject(selectedProjectId);

    const cost =
        useProjectCost(selectedProjectId);

    const [showCostDetails, setShowCostDetails] =
        useState(false);

    if (lookup.isLoading) {
        return <div>Loading...</div>;
    }

    if (lookup.isError) {
        return <div>Error loading projects.</div>;
    }

    return (
        <div className="flex flex-col gap-6">

            <h1 className="text-2xl font-bold">
                Projects Dashboard
            </h1>

            <ProjectSelector
                projects={lookup.data}
                selectedProjectId={selectedProjectId}
                onSelect={setSelectedProjectId}
                onAdd={() => {
                    addProject.reset();
                    setShowAddProject(true);
                }}
            />

            {showAddProject && (
                <AddProjectModal
                    onClose={() => setShowAddProject(false)}
                    onSubmit={(dto) =>
                        addProject.mutate(dto, {
                            onSuccess: () => setShowAddProject(false)
                        })
                    }
                    isSubmitting={addProject.isPending}
                    submitError={
                        addProject.isError
                            ? addProject.error instanceof Error
                                ? addProject.error.message
                                : "Unable to create project."
                            : undefined
                    }
                />
            )}

            {selectedProjectId &&
                project.data &&
                cost.data && (
                    <>
                        {/* Summary */}

                        <div className="bg-slate-800 rounded p-6">
                            <h2 className="text-xl font-bold mb-4">
                                {project.data.name}
                            </h2>

                            <p>
                                Printer:
                                {" "}
                                {project.data.printer_Name}
                            </p>

                            <p>
                                Print Time:
                                {" "}
                                {project.data.print_Time}
                                {" "}
                                hours
                            </p>

                            <p>
                                Finishing Time:
                                {" "}
                                {project.data.finishing_Time}
                                {" "}
                                hours
                            </p>
                        </div>

                        {/* Costs */}

                        <div className="bg-slate-800 rounded p-6">

                            <h2 className="text-xl font-bold mb-4">
                                Cost Summary
                            </h2>

                            <div className="mb-4">
                                <div>
                                    Total Cost:
                                    ${cost.data.totalCost}
                                </div>

                                <div className="text-green-400 font-bold">
                                    Suggested Price:
                                    ${cost.data.finalPrice}
                                </div>
                            </div>

                            <button
                                onClick={() =>
                                    setShowCostDetails(
                                        !showCostDetails
                                    )
                                }
                                className="text-tactical-cyan hover:underline"
                            >
                                {showCostDetails
                                    ? "Hide Details"
                                    : "Show Details"}
                            </button>
                                
                            {showCostDetails && (
                                <div className="mt-4 border-t pt-4">
                                
                                    <div>
                                        Filament:
                                        ${cost.data.filamentCost}
                                    </div>
                            
                                    <div>
                                        Materials:
                                        ${cost.data.materialCost}
                                    </div>
                            
                                    <div>
                                        Electricity:
                                        ${cost.data.printerCost}
                                    </div>
                            
                                    <div>
                                        Labor:
                                        ${cost.data.laborCost}
                                    </div>
                            
                                    <div>
                                        Modifiers:
                                        ${cost.data.modifierAdjustment}
                                    </div>
                            
                                </div>
                            )}

                        </div>

                        {/* Filaments */}

                        <FilamentsTable filaments={project.data.filaments} />

                        {/* Materials */}

                        <MaterialsTable materials={project.data.materials} />

                    </>
                )}
        </div>
    );
}