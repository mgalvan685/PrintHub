import {
    useQuery,
    useMutation
} from "@tanstack/react-query";

import {
    getGlobalSettings,
    updateGlobalSettings
} from "../api/globalSettings";

import type {
    UpdateGlobalSettingsDto
} from "../types/globalSettings";

export const useGlobalSettings = () => {
    const settings = useQuery({
        queryKey: ["globalSettings"],
        queryFn: getGlobalSettings
    });

    const updateSettings = useMutation({
        mutationFn: (dto: UpdateGlobalSettingsDto) =>
            updateGlobalSettings(dto),

        onSuccess: () => settings.refetch()
    });

    return {
        settings,
        updateSettings
    };
};