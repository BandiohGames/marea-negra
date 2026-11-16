// Movimiento de agua. Cada ola es un SVG de dos periodos que se desplaza la mitad de su ancho:
// al repetir el patrón el bucle queda perfecto. Sin JavaScript: solo CSS (ver index.css).

// Patrón de una ola de 1200 px de ancho (4 periodos). Se repite para llenar el bucle.
const RUTA_OLA = 'M0 80 Q 75 20 150 80 T 300 80 T 450 80 T 600 80 T 750 80 T 900 80 T 1050 80 T 1200 80 L 1200 160 L 0 160 Z';

interface CapaProps {
  color: string;
  opacidad?: number;
  duracion: number;
  invertida?: boolean;
  altura?: string;
  className?: string;
}

export function CapaOla({ color, opacidad = 1, duracion, invertida = false, altura = 'h-full', className = '' }: CapaProps) {
  return (
    <div className={`absolute bottom-0 left-0 w-[200%] ${altura} ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className="ola-animada block h-full w-full"
        style={{ '--dur': `${duracion}s`, animationDirection: invertida ? 'reverse' : 'normal', opacity: opacidad } as React.CSSProperties}
        focusable="false"
      >
        <path d={RUTA_OLA} style={{ fill: color }} />
      </svg>
    </div>
  );
}

// Fondo de la portada: tres capas de agua que se mueven a distinta velocidad.
export function OlaFondo({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-40 overflow-hidden md:h-56 ${className}`} aria-hidden="true">
      <CapaOla color="rgb(var(--c-agua))" opacidad={0.22} duracion={26} altura="h-[70%]" />
      <CapaOla color="rgb(var(--c-cochayuyo))" opacidad={0.28} duracion={18} invertida altura="h-[55%]" />
      <CapaOla color="rgb(var(--c-copihue))" opacidad={0.9} duracion={12} altura="h-[32%]" />
    </div>
  );
}

// Divisor entre secciones: el borde superior de la siguiente sección se mueve.
export function DivisorOla({ color = 'rgb(var(--c-cochayuyo))', className = '' }: { color?: string; className?: string }) {
  return (
    <div className={`relative h-14 overflow-hidden md:h-20 ${className}`} aria-hidden="true">
      <CapaOla color={color} duracion={20} altura="h-full" />
    </div>
  );
}

// Ola que sube dentro de una tarjeta cuando el visitante la señala.
export function OlaTarjeta() {
  return (
    <div className="ola-tarjeta pointer-events-none absolute inset-x-0 bottom-0 h-full" aria-hidden="true">
      <CapaOla color="rgb(var(--c-agua))" opacidad={0.85} duracion={6} altura="h-[46%]" />
    </div>
  );
}

