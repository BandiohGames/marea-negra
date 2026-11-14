import { useId } from 'react';

// Marca Quila: sol de enero sobre el mar. Círculo partido por la curva de una ola:
// arriba sol (amarillo), abajo mar y ola (copihue). Dos colores planos, sin detalle fino,
// para que se lea igual a 16 px, en monocromo y sobre fondos claros u oscuros.

interface MarkProps {
  size?: number;
  className?: string;
}

export function Isotipo({ size = 40, className }: MarkProps) {
  const clipId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Quila Surf Club"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="24" cy="24" r="24" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="48" height="48" fill="#F4B63F" />
        <path d="M0 33 C 10 26, 22 24, 30 18 C 36 13, 40 10, 48 8 L 48 48 L 0 48 Z" fill="#C93A2F" />
      </g>
    </svg>
  );
}

interface LogoProps {
  className?: string;
  /** 'completo' muestra el descriptor; 'compacto' solo el nombre. */
  variante?: 'completo' | 'compacto';
}

export function Logo({ className = '', variante = 'completo' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Isotipo size={40} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.25rem] font-extrabold tracking-[-0.01em] text-tinta">
          Quila
        </span>
        {variante === 'completo' && (
          <span className="mt-1 text-[0.75rem] font-semibold text-roca">
            Surf Club · Costa de ejemplo
          </span>
        )}
      </span>
    </span>
  );
}
