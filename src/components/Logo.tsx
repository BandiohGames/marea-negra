// Isotipo original: una rompiente izquierda (labio de la ola), líneas de agua y la quilla de una tabla.
// Blanco y negro basalto con un solo acento cobre; se lee bien desde 24 px.

interface MarkProps {
  size?: number;
  className?: string;
}

export function Isotipo({ size = 40, className }: MarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Marea Negra"
    >
      <rect width="48" height="48" fill="#111618" />
      <path d="M6 31 C 12 17, 27 10, 42 16" stroke="#F5F2EB" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M6 38 C 16 33, 31 33, 42 38" stroke="#F5F2EB" strokeWidth="1.5" fill="none" opacity="0.5" />
      <path d="M20.5 43 L23.5 34 L26.5 43 Z" fill="#C85A32" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** 'completo' muestra el nombre y el descriptor; 'compacto' solo el nombre. */
  variante?: 'completo' | 'compacto';
}

export function Logo({ className = '', variante = 'completo' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Isotipo size={40} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-extrabold tracking-[0.04em] text-basalto">
          MAREA NEGRA
        </span>
        {variante === 'completo' && (
          <span className="mt-1 font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-roca">
            Quiver Club · Pichilemu
          </span>
        )}
      </span>
    </span>
  );
}
