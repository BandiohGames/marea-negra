import { useId } from 'react';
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
// colgando desde arriba. El SVG mide el doble de la pantalla y se corre la mitad (ola-animada):
// para que el bucle no se note, el ancho de 1200 debe tener un número PAR de dunas (n), así la
// mitad que se corre empalma exacto con el comienzo. Cada duna varía un poco de alto (desfase).
function rutaDuna(alto: number, hondo: number, n: number, desfase = 0) {
  const p = 1200 / n;
  let d = `M0 0 L0 ${alto}`;
  for (let k = 0; k < n; k++) {
    const x0 = k * p;
    // la altura se repite cada n/2 dunas: así la segunda mitad es copia de la primera
    const h = hondo * (0.78 + 0.22 * Math.sin(((k % (n / 2)) / (n / 2)) * 2 * Math.PI + desfase));
    d += ` C ${x0 + p * 0.28} ${alto + h * 0.25} ${x0 + p * 0.57} ${alto + h} ${x0 + p * 0.75} ${alto + h * 0.9}`;
    d += ` C ${x0 + p * 0.85} ${alto + h * 0.84} ${x0 + p * 0.93} ${alto + h * 0.15} ${x0 + p} ${alto}`;
  }
  return `${d} L1200 0 Z`;
}

/** Mezcla dos colores #rrggbb (t = 0 da a, t = 1 da b). */
const mezclar = (a: string, b: string, t: number) => {
  const ca = parseInt(a.slice(1), 16), cb = parseInt(b.slice(1), 16);
  const c = [16, 8, 0].map((s) => Math.round(((ca >> s) & 255) * (1 - t) + ((cb >> s) & 255) * t));
  return `rgb(${c.join(',')})`;
};
const FONDO_PAGINA = '#e6ece9'; // --bg-primary

/** Borde inferior de la portada: la arena se termina en dunas que se mueven despacio y se van
 *  esfumando hacia el color de la página (las de atrás, más claras), con una sombra suave bajo la
 *  duna delantera. */
export function DivisorArena({ color, fondo = FONDO_PAGINA }: { color: string; fondo?: string }) {
  const id = useId();
  const capas = [
    { fill: mezclar(color, fondo, 0.68), dur: 70, ruta: rutaDuna(62, 50, 2, 1.1), inv: true, sombra: false },
    { fill: mezclar(color, fondo, 0.38), dur: 52, ruta: rutaDuna(46, 52, 4, 2.3), inv: false, sombra: false },
    { fill: color, dur: 38, ruta: rutaDuna(26, 50, 4, 0), inv: true, sombra: true },
  ];
  return (
    <div className="pointer-events-none relative -mt-px h-20 overflow-hidden md:h-28" aria-hidden="true">
      {capas.map((c, i) => (
        <div key={i} className="absolute inset-x-0 top-0 h-full w-[200%]">
          <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="ola-animada block h-full w-full overflow-visible" style={{ '--dur': `${c.dur}s`, animationDirection: c.inv ? 'reverse' : 'normal' } as React.CSSProperties} focusable="false">
            {c.sombra && (
              <defs>
                <filter id={`${id}-s`} x="-5%" y="-20%" width="110%" height="160%">
                  <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#7a5a3c" floodOpacity="0.22" />
                </filter>
              </defs>
            )}
            <path d={c.ruta} fill={c.fill} filter={c.sombra ? `url(#${id}-s)` : undefined} />
          </svg>
        </div>
      ))}
    </div>
  );
}
