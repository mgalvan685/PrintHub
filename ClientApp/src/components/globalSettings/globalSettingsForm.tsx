import { useEffect, useState } from "react";

import TacticalButton from "../TacticalButton";

import type {
    GlobalSettingsDto,
    UpdateGlobalSettingsDto
} from "../../types/globalSettings";

interface Props {
    settings: GlobalSettingsDto;
    onSave: (dto: UpdateGlobalSettingsDto) => void;
    isSaving: boolean;
}

export default function GlobalSettingsForm({
    settings,
    onSave,
    isSaving
}: Props) {
    const [form, setForm] =
        useState<UpdateGlobalSettingsDto>(settings);

    useEffect(() => {
        setForm(settings);
    }, [settings]);

    return (
        <div className="bg-slate-800 rounded-lg p-6 flex flex-col gap-4">

            <div>
                <label className="block mb-1">
                    Electricity Rate
                </label>

                <input
                    type="number"
                    step="0.01"
                    value={form.electricity_Rate ?? ""}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            electricity_Rate:
                                Number(e.target.value)
                        })
                    }
                    className="w-full p-2 rounded bg-slate-700"
                />
            </div>

            <div>
                <label className="block mb-1">
                    Labor Rate
                </label>

                <input
                    type="number"
                    step="0.01"
                    value={form.labor_Rate ?? ""}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            labor_Rate:
                                Number(e.target.value)
                        })
                    }
                    className="w-full p-2 rounded bg-slate-700"
                />
            </div>

            <div>
                <label className="block mb-1">
                    Default Markup
                </label>

                <input
                    type="number"
                    step="0.01"
                    value={form.default_Markup ?? ""}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            default_Markup:
                                Number(e.target.value)
                        })
                    }
                    className="w-full p-2 rounded bg-slate-700"
                />
            </div>

            <div>
                <label className="block mb-1">
                    Waste Multiplier
                </label>

                <input
                    type="number"
                    step="0.01"
                    value={
                        form.default_Waste_Multiplier ?? ""
                    }
                    onChange={(e) =>
                        setForm({
                            ...form,
                            default_Waste_Multiplier:
                                Number(e.target.value)
                        })
                    }
                    className="w-full p-2 rounded bg-slate-700"
                />
            </div>

            <div>
                <label className="block mb-1">
                    Rounding Mode
                </label>

                <select
                    value={form.rounding_Mode ?? 0}
                    onChange={(e) =>
                        setForm({
                            ...form,
                            rounding_Mode:
                                Number(e.target.value)
                        })
                    }
                    className="w-full p-2 rounded bg-slate-700"
                >
                    <option value={0}>
                        Bankers
                    </option>

                    <option value={1}>
                        Away From Zero
                    </option>

                    <option value={2}>
                        Up
                    </option>

                    <option value={3}>
                        Down
                    </option>
                </select>
            </div>

            <div className="flex justify-end">
                <TacticalButton
                    onClick={() => onSave(form)}
                    isDisabled={isSaving}
                >
                    {isSaving
                        ? "Saving..."
                        : "Save Settings"}
                </TacticalButton>
            </div>

        </div>
    );
}