import { useEffect, useRef, useState, type FormEvent } from "react";
import TacticalCard from "../../TacticalCard";
import TacticalButton from "../../TacticalButton";
import type { NewProjectDto } from "../../../types/project";
import { usePrinters } from "../../../hooks/usePrinters";
import { useFilaments } from "../../../hooks/useFilaments";
import { useMaterials } from "../../../hooks/useMaterials";

interface FilamentRow {
  key: number;
  filamentId: string;
  usageG: string;
}

interface MaterialRow {
  key: number;
  materialId: string;
  usage: string;
}

export default function AddProjectModal({
  onClose,
  onSubmit,
  isSubmitting = false,
  submitError
}: {
  onClose: () => void;
  onSubmit: (dto: NewProjectDto) => void;
  isSubmitting?: boolean;
  submitError?: string;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [printerId, setPrinterId] = useState("");
  const [printTime, setPrintTime] = useState("");
  const [finishingTime, setFinishingTime] = useState("");
  const [filamentRows, setFilamentRows] = useState<FilamentRow[]>([]);
  const [materialRows, setMaterialRows] = useState<MaterialRow[]>([]);
  const nextFilamentKey = useRef(0);
  const nextMaterialKey = useRef(0);
  const { printers } = usePrinters();
  const { filaments } = useFilaments();
  const { materials } = useMaterials();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || filamentRows.length === 0) return;

    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      printer_ID: Number(printerId),
      print_Time: Number(printTime),
      finishing_Time: Number(finishingTime),
      filaments: filamentRows.map(row => ({
        filament_ID: Number(row.filamentId),
        usage_G: Number(row.usageG)
      })),
      materials: materialRows.map(row => ({
        material_ID: Number(row.materialId),
        usage: Number(row.usage)
      }))
    });
  };

  const hasPrinters = Boolean(printers.data?.length);
  const hasFilaments = Boolean(filaments.data?.length);
  const hasMaterials = Boolean(materials.data?.length);
  const selectedFilamentIds = new Set(
    filamentRows.map(row => row.filamentId).filter(Boolean)
  );
  const selectedMaterialIds = new Set(
    materialRows.map(row => row.materialId).filter(Boolean)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-project-title"
        className="max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto"
      >
        <TacticalCard>
          <h2 id="add-project-title" className="mb-4 text-xl font-bold">
            Add Project
          </h2>

          <form onSubmit={handleSubmit}>
            <label className="mb-3 flex flex-col gap-1 text-left">
              <span className="text-tactical-text2">Project Name</span>
              <input
                autoFocus
                required
                maxLength={120}
                pattern=".*\S.*"
                title="Enter a project name."
                value={name}
                onChange={event => setName(event.target.value)}
                className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
              />
            </label>

            <label className="mb-3 flex flex-col gap-1 text-left">
              <span className="text-tactical-text2">Description (optional)</span>
              <textarea
                rows={3}
                maxLength={1000}
                value={description}
                onChange={event => setDescription(event.target.value)}
                className="resize-y rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
              />
            </label>

            <label className="mb-3 flex flex-col gap-1 text-left">
              <span className="text-tactical-text2">Printer</span>
              <select
                required
                value={printerId}
                onChange={event => setPrinterId(event.target.value)}
                disabled={printers.isLoading || !hasPrinters}
                className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text disabled:opacity-60"
              >
                <option value="">
                  {printers.isLoading ? "Loading printers..." : "Select a printer"}
                </option>
                {printers.data?.map(printer => (
                  <option key={printer.id} value={printer.id}>
                    {printer.brand} {printer.name}
                  </option>
                ))}
              </select>
            </label>

            {printers.isError && (
              <p role="alert" className="mb-3 text-left text-red-400">
                Unable to load printers. Please try again.
              </p>
            )}
            {!printers.isLoading && !printers.isError && !hasPrinters && (
              <p className="mb-3 text-left text-tactical-text2">
                Add a printer before creating a project.
              </p>
            )}

            <fieldset className="mb-4 rounded border border-tactical-border p-3 text-left">
              <legend className="px-1 font-semibold">Filaments (required)</legend>
              {filamentRows.map(row => (
                <div key={row.key} className="mb-3 grid gap-2 sm:grid-cols-[1fr_9rem_auto]">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm text-tactical-text2">Filament</span>
                    <select
                      required
                      value={row.filamentId}
                      onChange={event => {
                        const filamentId = event.target.value;
                        setFilamentRows(current =>
                          current.map(item =>
                            item.key === row.key ? { ...item, filamentId } : item
                          )
                        );
                      }}
                      className="min-w-0 rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                    >
                      <option value="">Select a filament</option>
                      {filaments.data
                        ?.filter(
                          filament =>
                            String(filament.id) === row.filamentId ||
                            !selectedFilamentIds.has(String(filament.id))
                        )
                        .map(filament => (
                          <option key={filament.id} value={filament.id}>
                            {filament.brand} - {filament.material} - {filament.color}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm text-tactical-text2">Usage (g)</span>
                    <input
                      required
                      type="number"
                      min="0.001"
                      step="any"
                      value={row.usageG}
                      onChange={event => {
                        const usageG = event.target.value;
                        setFilamentRows(current =>
                          current.map(item =>
                            item.key === row.key ? { ...item, usageG } : item
                          )
                        );
                      }}
                      className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFilamentRows(current =>
                        current.filter(item => item.key !== row.key)
                      )
                    }
                    className="self-end pb-2 text-tactical-text2 hover:text-red-400"
                    aria-label="Remove filament"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {filaments.isError && (
                <p role="alert" className="mb-2 text-red-400">
                  Unable to load filaments.
                </p>
              )}
              {!filaments.isLoading && !filaments.isError && !hasFilaments && (
                <p className="mb-2 text-tactical-text2">
                  No filaments available. Add a filament before creating a project.
                </p>
              )}
              {filamentRows.length === 0 && hasFilaments && (
                <p className="mb-2 text-tactical-text2">
                  Add at least one filament to create a project.
                </p>
              )}
              <button
                type="button"
                disabled={
                  filaments.isLoading ||
                  filaments.isError ||
                  !hasFilaments ||
                  filamentRows.length >= (filaments.data?.length ?? 0)
                }
                onClick={() =>
                  setFilamentRows(current => [
                    ...current,
                    {
                      key: nextFilamentKey.current++,
                      filamentId: "",
                      usageG: ""
                    }
                  ])
                }
                className="text-tactical-cyan hover:underline disabled:opacity-50"
              >
                {filaments.isLoading ? "Loading filaments..." : "+ Add filament"}
              </button>
            </fieldset>

            <fieldset className="mb-4 rounded border border-tactical-border p-3 text-left">
              <legend className="px-1 font-semibold">Materials (optional)</legend>
              {materialRows.map(row => (
                <div key={row.key} className="mb-3 grid gap-2 sm:grid-cols-[1fr_9rem_auto]">
                  <label className="flex flex-col gap-1">
                    <span className="text-sm text-tactical-text2">Material</span>
                    <select
                      required
                      value={row.materialId}
                      onChange={event => {
                        const materialId = event.target.value;
                        setMaterialRows(current =>
                          current.map(item =>
                            item.key === row.key ? { ...item, materialId } : item
                          )
                        );
                      }}
                      className="min-w-0 rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                    >
                      <option value="">Select a material</option>
                      {materials.data
                        ?.filter(
                          material =>
                            String(material.id) === row.materialId ||
                            !selectedMaterialIds.has(String(material.id))
                        )
                        .map(material => (
                          <option key={material.id} value={material.id}>
                            {material.name} ({material.units})
                          </option>
                        ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-sm text-tactical-text2">Usage</span>
                    <input
                      required
                      type="number"
                      min="0.001"
                      step="any"
                      value={row.usage}
                      onChange={event => {
                        const usage = event.target.value;
                        setMaterialRows(current =>
                          current.map(item =>
                            item.key === row.key ? { ...item, usage } : item
                          )
                        );
                      }}
                      className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setMaterialRows(current =>
                        current.filter(item => item.key !== row.key)
                      )
                    }
                    className="self-end pb-2 text-tactical-text2 hover:text-red-400"
                    aria-label="Remove material"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {materials.isError && (
                <p role="alert" className="mb-2 text-red-400">
                  Unable to load materials.
                </p>
              )}
              {!materials.isLoading && !materials.isError && !hasMaterials && (
                <p className="mb-2 text-tactical-text2">No materials available.</p>
              )}
              <button
                type="button"
                disabled={
                  materials.isLoading ||
                  materials.isError ||
                  !hasMaterials ||
                  materialRows.length >= (materials.data?.length ?? 0)
                }
                onClick={() =>
                  setMaterialRows(current => [
                    ...current,
                    {
                      key: nextMaterialKey.current++,
                      materialId: "",
                      usage: ""
                    }
                  ])
                }
                className="text-tactical-cyan hover:underline disabled:opacity-50"
              >
                {materials.isLoading ? "Loading materials..." : "+ Add material"}
              </button>
            </fieldset>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="mb-3 flex flex-col gap-1 text-left">
                <span className="text-tactical-text2">Print Time (hours)</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={printTime}
                  onChange={event => setPrintTime(event.target.value)}
                  className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                />
              </label>

              <label className="mb-3 flex flex-col gap-1 text-left">
                <span className="text-tactical-text2">Finishing Time (hours)</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="any"
                  value={finishingTime}
                  onChange={event => setFinishingTime(event.target.value)}
                  className="rounded border border-tactical-border bg-tactical-bg px-3 py-2 text-tactical-text"
                />
              </label>
            </div>

            {submitError && (
              <p role="alert" className="mb-3 text-left text-red-400">
                {submitError}
              </p>
            )}

            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="text-tactical-text2 hover:text-tactical-cyan disabled:opacity-60"
              >
                Cancel
              </button>
              <TacticalButton
                isDisabled={
                  isSubmitting ||
                  !hasPrinters ||
                  printers.isError ||
                  filaments.isLoading ||
                  filaments.isError ||
                  !hasFilaments ||
                  filamentRows.length === 0
                }
              >
                {isSubmitting ? "Saving..." : "Create Project"}
              </TacticalButton>
            </div>
          </form>
        </TacticalCard>
      </div>
    </div>
  );
}
