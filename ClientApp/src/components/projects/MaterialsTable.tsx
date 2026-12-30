import type { ProjectMaterial } from "../../types/project";

interface Props {
    materials: ProjectMaterial[];
}

export default function MaterialsTable({
    materials
}: Props) {
    if (!materials.length) {
        return (
            <div className="bg-slate-800 rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4">
                    Materials
                </h2>

                <p className="text-tactical-text2">
                    No materials used.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-slate-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">
                Materials
            </h2>

            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-slate-600">
                        <th className="p-2">
                            Name
                        </th>

                        <th className="p-2 text-right">
                            Usage
                        </th>

                        <th className="p-2 text-right">
                            Cost/Unit
                        </th>

                        <th className="p-2 text-right">
                            Total
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {materials.map(material => (
                        <tr
                            key={material.material_ID}
                            className="border-b border-slate-700"
                        >
                            <td className="p-2">
                                {material.name}
                            </td>

                            <td className="p-2 text-right">
                                {material.usage} {material.units}
                            </td>

                            <td className="p-2 text-right">
                                $
                                {material.cost_At_Time.toFixed(2)}
                            </td>

                            <td className="p-2 text-right font-semibold">
                                $
                                {(
                                    material.usage *
                                    material.cost_At_Time
                                ).toFixed(2)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}