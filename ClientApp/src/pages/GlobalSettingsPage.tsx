import { useGlobalSettings } from "../hooks/useGlobalSettings";
import GlobalSettingsForm from "../components/globalSettings/globalSettingsForm";

export default function GlobalSettingsPage() {
    const {
        settings,
        updateSettings
    } = useGlobalSettings();

    console.log(settings);

    if (settings.isLoading) {
        return <div>Loading...</div>;
    }

    if (settings.isError) {
        return <div>Error loading global settings.</div>;
    }

    if (!settings.data) {
        return <div>No settings found.</div>;
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">
                    Global Settings
                </h1>
            </div>

            <GlobalSettingsForm
                settings={settings.data}
                onSave={(dto) =>
                    updateSettings.mutate(dto)
                }
                isSaving={updateSettings.isPending}
            />
        </div>
    );
}