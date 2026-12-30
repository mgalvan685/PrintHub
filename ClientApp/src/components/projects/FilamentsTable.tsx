import type { ProjectFilament } from "../../types/project";

interface Props {
    filaments: ProjectFilament[];
}

export default function FilamentsTable({
    filaments
}: Props) {
    if (!filaments.length) {
        return (
            <div className="bg-slate-800 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">
                    Filaments
                </h2>

                <p className="text-tactical-text2">
                    No filaments used.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-slate-800 rounded p-6">

            <h2 className="text-xl font-bold mb-4">
                Filaments
            </h2>

            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-slate-600">
                        <th className="p-2">Brand</th>
                        <th className="p-2 text-right">Material</th>
                        <th className="p-2 text-right">Color</th>
                        <th className="p-2 text-right">Usage (g)</th>
                        <th className="p-2 text-right">Cost/G</th>
                        <th className="p-2 text-right">Total</th>
                    </tr>
                </thead>

                <tbody>
                    {filaments.map(filament => (
                        <tr key={filament.filament_ID} className="border-b border-slate-700">
                            <td className="p-2">{filament.brand}</td>
                            <td className="p-2 text-right">{filament.material}</td>
                            <td className="p-2 text-right">{filament.color}</td>
                            <td className="p-2 text-right">{filament.usage_G}</td>
                            <td className="p-2 text-right">${filament.cost_At_Time.toFixed(4)}</td>
                            <td className="p-2 text-right font-semibold text-tactical-cyan">
                                $
                                {(
                                    filament.usage_G *
                                    filament.cost_At_Time
                                ).toFixed(2)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}