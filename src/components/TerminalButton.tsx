import "./TerminalButton.css";

export function TerminalButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="terminal-button"
      type="button"
      aria-label="Open terminal"
      title="Terminal (Ctrl+Alt+T)"
      onClick={onClick}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 8L14 16L6 24M16 24H26" />
      </svg>
    </button>
  );
}
