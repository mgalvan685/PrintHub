import { useQuery } from "@tanstack/react-query";
import { getProjectLookup, getProject, getProjectCost } from "../api/projects";
import { useMutation } from "@tanstack/react-query";
import { createProject } from "../api/projects";
import type { NewProjectDto } from "../types/project";

export const useProjectLookup = () =>
    useQuery({
        queryKey: ["projectLookup"],
        queryFn: getProjectLookup
    });

export const useProject = (
    projectId: number | null
) =>
    useQuery({
        queryKey: ["project", projectId],
        queryFn: () => getProject(projectId!),
        enabled: projectId !== null
    });

export const useProjectCost = (
    projectId: number | null
) =>
    useQuery({
        queryKey: ["projectCost", projectId],
        queryFn: () => getProjectCost(projectId!),
        enabled: projectId !== null
    });

export const useAddProject = (
    refetchLookup: () => void
) =>
{
    return useMutation({
        mutationFn: (
            dto: NewProjectDto
        ) => createProject(dto),

        onSuccess: () => {
            refetchLookup();
        }
    });
};