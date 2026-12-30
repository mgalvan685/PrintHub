import { api } from "./axios";
import type { NewProjectDto } from "../types/project";

export const getProjectLookup = () =>
    api.get("/projects/lookup")
        .then(r => r.data);

export const getProject = (id: number) =>
    api.get(`/projects/${id}`)
        .then(r => r.data);

export const getProjectCost = (id: number) =>
    api.get(`/projects/${id}/cost`)
        .then(r => r.data);

export const createProject = (
    dto: NewProjectDto
) =>
    api.post("/projects", dto)
        .then(r => r.data);