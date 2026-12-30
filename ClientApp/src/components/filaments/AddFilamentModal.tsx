import { useState } from "react";
import TacticalCard from "../TacticalCard";
import TacticalButton from "../TacticalButton";
import TacticalInput from "../TacticalInput";
import type { NewFilamentDto } from "../../types/filament";

export default function AddFilamentModal({
  onClose,
  onSubmit
}: {
  onClose: () => void;
  onSubmit: (dto: NewFilamentDto) => void;
}) {
  const [brand, setBrand] = useState("");
  const [material, setMaterial] = useState("");
  const [texture, setTexture] = useState("");
  const [color, setColor] = useState("");
  const [cost, setCost] = useState("");
  const [weightGrams, setWeightGrams] = useState<number>(1000);

  const handleSubmit = () => {
    const parsedCost = Number(cost);

    if (
      !brand.trim() ||
      !material.trim() ||
      !color.trim() ||
      !Number.isFinite(parsedCost) ||
      parsedCost <= 0
    ) {
      return;
    }

    onSubmit({
      brand,
      material,
      texture,
      color,
      weight_Grams: weightGrams,
      cost: parsedCost
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <TacticalCard>
        <h2 className="text-xl font-bold mb-4">
          Add Filament
        </h2>

        <TacticalInput
          label="Brand"
          value={brand}
          onChange={setBrand}
        />

        <TacticalInput
          label="Material"
          value={material}
          onChange={setMaterial}
        />

        <TacticalInput
          label="Texture"
          value={texture}
          onChange={setTexture}
        />

        <TacticalInput
          label="Color"
          value={color}
          onChange={setColor}
        />

        {/* Filament Weight */}
        <div className="my-4">
          <label className="block text-tactical-text2 mb-2">
            Spool Weight
          </label>

          <div className="flex flex-wrap items-center gap-6">
            {[
              { label: "250g", value: 250 },
              { label: "1kg", value: 1000 },
              { label: "2kg", value: 2000 }
            ].map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="filamentWeight"
                  value={option.value}
                  checked={weightGrams === option.value}
                  onChange={() => setWeightGrams(option.value)}
                  className="accent-tactical-cyan"
                />

                <span className="text-tactical-text">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <TacticalInput
          label="Spool Cost"
          value={cost}
          onChange={setCost}
          type="number"
        />

        <div className="flex gap-3 mt-4">
          <TacticalButton onClick={handleSubmit}>
            Save
          </TacticalButton>

          <button
            type="button"
            onClick={onClose}
            className="text-tactical-text2 hover:text-tactical-cyan"
          >
            Cancel
          </button>
        </div>
      </TacticalCard>
    </div>
  );
}