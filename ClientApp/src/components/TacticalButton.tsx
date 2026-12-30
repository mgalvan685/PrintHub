export default function TacticalButton({
  children,
  onClick,
  isDisabled = false,
  title = ""
}: {
  children: React.ReactNode;
  onClick?: () => void;
  isDisabled?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      title={title}
      className="bg-tactical-cyan text-tactical-bg font-semibold px-4 py-2 rounded hover:bg-tactical-cyan2 transition"
    >
      {children}
    </button>
  );
}
