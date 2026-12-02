interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

// Mismo patrón de track+knob que el toggle "Disponible ahora" del home
// prestador (src/pages/provider/Home.tsx) — reusado acá para Configuración.
// Vive siempre sobre la caja navy de Configuración (ver Profile.tsx), así
// que el track en estado apagado lleva un borde claro: sin él, un track
// navy sobre esa misma caja navy se vuelve invisible y el switch parece
// solo el circulito prendido flotando.
export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 rounded-pill border transition-colors ${
        checked ? "border-accent bg-accent" : "border-cream/40 bg-cream/10"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-cream transition-all ${checked ? "right-0.5" : "left-0.5"}`}
      />
    </button>
  );
}
