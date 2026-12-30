import { api } from "./axios";
import type { FilamentDto, NewFilamentDto } from "../types/filament";

export const getFilaments = () =>
  api.get<FilamentDto[]>("/filaments").then(r => r.data);

export const createFilament = (dto: NewFilamentDto) =>
  api.post("/filaments", dto).then(r => r.data);

export const deleteFilament = (id: number) =>
    api.delete(`/filaments/${id}`);