import { api } from "./axios";
import type { MaterialDto, NewMaterialDto } from "../types/material";

export const getMaterials = () =>
  api.get<MaterialDto[]>("/materials").then(r => r.data);

export const createMaterial = (dto: NewMaterialDto) =>
  api.post("/materials", dto).then(r => r.data);
