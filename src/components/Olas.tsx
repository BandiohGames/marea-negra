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
        <path d={RUTA_OLA} fill={color} />
      </svg>
    </div>
  );
}

// Fondo de la portada: tres capas de agua que se mueven a distinta velocidad.
export function OlaFondo({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-40 overflow-hidden md:h-56 ${className}`} aria-hidden="true">
      <CapaOla color="#2F6F7E" opacidad={0.22} duracion={26} altura="h-[70%]" />
      <CapaOla color="#1F4A3D" opacidad={0.28} duracion={18} invertida altura="h-[55%]" />
      <CapaOla color="#C93A2F" opacidad={0.9} duracion={12} altura="h-[32%]" />
    </div>
  );
}

// Divisor entre secciones: el borde superior de la siguiente sección se mueve.
export function DivisorOla({ color = '#1F4A3D', className = '' }: { color?: string; className?: string }) {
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
      <CapaOla color="#2F6F7E" opacidad={0.85} duracion={6} altura="h-[46%]" />
    </div>
  );
}

// ---------- Arena: la portada termina en dunas que el viento va corriendo ----------
// Perfil de duna (asimétrico: subida larga y caída corta, como la arena movida por el viento),
// colgando desde arriba. 3 periodos de 400 px; el SVG se repite y se corre la mitad (ola-animada).
function rutaDuna(alto: number, hondo: number) {
  let d = `M0 0 L0 ${alto}`;
  for (let x0 = 0; x0 < 1200; x0 += 400) {
    d += ` C ${x0 + 110} ${alto + hondo * 0.25} ${x0 + 230} ${alto + hondo} ${x0 + 300} ${alto + hondo * 0.9}`;
    d += ` C ${x0 + 340} ${alto + hondo * 0.84} ${x0 + 372} ${alto + hondo * 0.15} ${x0 + 400} ${alto}`;
  }
  return `${d} L1200 0 Z`;
}

const oscurecer = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  // Sombra cálida: el azul baja más que el rojo, así la arena se oscurece sin ponerse gris
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * (f - i * (1 - f) * 0.35)));
  return `rgb(${c.join(',')})`;
};

/** Borde inferior de la portada: la arena se termina en dunas que se mueven despacio. */
export function DivisorArena({ color }: { color: string }) {
  const capas = [
    { fill: oscurecer(color, 0.84), op: 0.55, dur: 46, ruta: rutaDuna(52, 60), inv: false },
    { fill: oscurecer(color, 0.93), op: 1, dur: 33, ruta: rutaDuna(40, 52), inv: true },
    { fill: color, op: 1, dur: 24, ruta: rutaDuna(26, 44), inv: false },
  ];
  return (
    <div className="pointer-events-none relative -mt-px h-16 overflow-hidden md:h-24" aria-hidden="true">
      {capas.map((c, i) => (
        <div key={i} className="absolute inset-x-0 top-0 h-full w-[200%]">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="ola-animada block h-full w-full" style={{ '--dur': `${c.dur}s`, animationDirection: c.inv ? 'reverse' : 'normal', opacity: c.op } as React.CSSProperties} focusable="false">
            <path d={c.ruta} fill={c.fill} />
          </svg>
        </div>
      ))}
    </div>
  );
}
