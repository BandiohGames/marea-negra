// Piezas de los gráficos del panel (sin librerías). Paleta validada con el validador de dataviz
// (fondo #F7F9F7): mar #00869F y copihue #C93A2F pasan croma, separación para daltonismo y contraste.
export const SERIE = { arriendo: '#00869F', clases: '#C93A2F' } as const;

export function Leyenda({ items }: { items: { nombre: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-roca">
      {items.map((i) => (
        <li key={i.nombre} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} aria-hidden="true" />
          {i.nombre}
        </li>
      ))}
    </ul>
  );
}

/** Medidor de cupo (p. ej. 3 de 4 alumnos), con texto: no depende solo del color. */
export function Cupo({ usados, max }: { usados: number; max: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2.5 w-5 rounded ${i < usados ? 'bg-[#00869F]' : 'bg-arena'}`} />
        ))}
      </span>
      <span className="text-[0.8125rem] font-semibold tabular-nums text-tinta">{usados}/{max}</span>
    </span>
  );
}
