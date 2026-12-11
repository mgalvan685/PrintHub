export default function TacticalButton({
  children,
  onClick,
  isDisabled = false
}: {
  children: React.ReactNode;
  onClick?: () => void;
  isDisabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      className="bg-tactical-cyan text-tactical-bg font-semibold px-4 py-2 rounded hover:bg-tactical-cyan2 transition"
    >
      {children}
    </button>
  );
}
