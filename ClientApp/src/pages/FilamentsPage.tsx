import { useState } from "react";
import { useFilaments } from "../hooks/useFilaments";
import TacticalButton from "../components/TacticalButton";
import FilamentsTable from "../components/filaments/FilamentsTable";
import AddFilamentModal from "../components/filaments/AddFilamentModal";

export default function FilamentsPage() {
  const { filaments, addFilament, removeFilament } = useFilaments();
  const [showModal, setShowModal] = useState(false);

  const confirmDelete = (id: number) => {
    const filament = filaments.data?.find((f) => f.id === id);
    const confirmed = window.confirm(
      `Are you sure you want to delete ${filament?.brand} ${filament?.material} ${filament?.color}?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) return;

    (removeFilament.mutate(id),
      {
        onError: () => {
          window.alert(
            "Unable to delete this filament. It may be associated with an existing project.",
          );
        },
      });
  };

  if (filaments.isLoading) return <div>Loading...</div>;
  if (filaments.isError) return <div>Error loading filaments.</div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Filaments</h1>
        <TacticalButton onClick={() => setShowModal(true)}>
          Add Filament
        </TacticalButton>
      </div>

      <FilamentsTable
        filaments={filaments.data ?? []}
        onDelete={confirmDelete}
      />

      <div>Coming soon: Filament editing</div>

      {showModal && (
        <AddFilamentModal
          onClose={() => setShowModal(false)}
          onSubmit={(dto) => {
            addFilament.mutate(dto);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
