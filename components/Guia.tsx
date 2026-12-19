// Ama, el personaje guía: una amapola que habla en frases cortas.
export function Guia({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", margin: "12px 0" }}>
      <div aria-hidden style={{ fontSize: 56, lineHeight: 1 }}>🌺</div>
      <div
        className="tarjeta"
        style={{ margin: 0, flex: 1, borderTopLeftRadius: 4, border: "2px solid #f3c1d3" }}
        role="status"
      >
        <strong style={{ color: "var(--rosa-oscuro)" }}>Ama dice:</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
