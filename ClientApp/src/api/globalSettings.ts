import { api } from "./axios";
import type { UpdateGlobalSettingsDto } from "../types/globalSettings";

export const getGlobalSettings = () =>
    api.get("/globalsettings")
        .then(r => r.data);

export const updateGlobalSettings = (
    dto: UpdateGlobalSettingsDto
) =>
    api.put("/globalsettings", dto)
        .then(r => r.data);