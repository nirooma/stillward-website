export function Eyebrow({ label, center = false }: { label: string; center?: boolean }) {
  return (
    <div className={center ? "eyebrow is-center" : "eyebrow"}>
      <div className={center ? "bar is-center" : "bar"} aria-hidden="true" />
      <span className="mono">{label}</span>
    </div>
  );
}
