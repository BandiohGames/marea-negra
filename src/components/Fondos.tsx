import { useId, type CSSProperties, type ReactNode } from 'react';
import { useIdioma } from '../i18n/idioma';

// Fotos de fondo: pocas y a todo el ancho, donde la foto ES el contenido (nunca detrás de
// tarjetas o formularios). Cada una en WebP a 640, 1280 y 1920 px: el navegador baja solo
// la que necesita según la pantalla. Créditos en /creditos y en public/fotos/CREDITOS.md.

export type NombreFondo = 'arriendo' | 'escuela' | 'club' | 'franja' | 'cierre';

export const FONDOS: Record<NombreFondo, {
  alt: string;
  /** object-position: qué parte de la foto se conserva al recortar. */
  posicion: string;
  lugar: string;
  autor: string;
  licencia: string;
  licenciaUrl: string;
  pagina: string;
  cambios?: string;
}> = {
  arriendo: {
    alt: 'Praia da Joaquina: arena larga, mar con espuma y cerros al fondo',
    posicion: '50% 62%',
    lugar: 'Praia da Joaquina, Florianópolis (SC)',
    autor: 'Rodrigo Soldon',
    licencia: 'CC BY 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:Joaquina_(3493501653).jpg',
  },
  escuela: {
    alt: 'Bañistas en la espuma de la orilla, con rocas y vegetación al fondo',
    posicion: '50% 58%',
    lugar: 'Praia da Joaquina, Florianópolis (SC)',
    autor: 'Rodrigo Soldon',
    licencia: 'CC BY 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:Joaquina_(3494332656).jpg',
  },
  club: {
    alt: 'Praia do Moçambique vista desde un mirador: mar turquesa, playa larga y rocas',
    posicion: '50% 42%',
    lugar: 'Praia do Moçambique, Florianópolis (SC)',
    autor: 'Adriana Cigognini',
    licencia: 'CC BY-SA 4.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:Praia_do_Mo%C3%A7ambique.jpg',
  },
  franja: {
    alt: 'Surfista pequeño dentro del tubo de una ola enorme y turquesa',
    posicion: '50% 55%',
    lugar: 'Sunset Beach, Hawái',
    autor: 'Ben Warren',
    licencia: 'CC0',
    licenciaUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:A_surfer_surfing_on_the_ocean_(Unsplash).jpg',
  },
  cierre: {
    alt: '',
    posicion: '50% 45%',
    lugar: 'Rio de Janeiro',
    autor: 'Ptérodactyl Ivo',
    licencia: 'CC BY 2.0',
    licenciaUrl: 'https://creativecommons.org/licenses/by/2.0/',
    pagina: 'https://commons.wikimedia.org/wiki/File:Carioca_Surfing_-11_(6047432295).jpg',
    cambios: 'reflejada en espejo y teñida en rojo',
  },
};

/** <img> responsivo de un fondo. `sizes` por defecto: ancho completo de la pantalla. */
export function FotoFondo({ nombre, className = '', style, prioridad = false, decorativa = false }: {
  nombre: NombreFondo;
  className?: string;
  style?: CSSProperties;
  /** true para la foto que se ve al cargar la página (se descarga primero). */
  prioridad?: boolean;
  /** true si es solo ambiente: sin texto alternativo para lectores de pantalla. */
  decorativa?: boolean;
}) {
  const { t } = useIdioma();
  const f = FONDOS[nombre];
  const base = `/fotos/fondos/${nombre}`;
  return (
    <img
      src={`${base}-1280.webp`}
      srcSet={`${base}-640.webp 640w, ${base}-1280.webp 1280w, ${base}-1920.webp 1920w`}
      sizes="100vw"
      alt={decorativa ? '' : t(f.alt)}
      loading={prioridad ? 'eager' : 'lazy'}
      fetchPriority={prioridad ? 'high' : 'auto'}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
      style={{ objectPosition: f.posicion, ...style }}
    />
  );
}

/**
 * Encabezado de página con foto: una franja de playa que se desvanece hacia el color de fondo,
 * de modo que no hay un corte brusco y el título (que se monta encima) se lee sobre el claro.
 */
export function BandaFoto({ nombre }: { nombre: NombreFondo }) {
  return (
    <div className="relative h-52 overflow-hidden sm:h-64 md:h-80" aria-hidden="false">
      <FotoFondo nombre={nombre} prioridad />
      {/* Desvanecido: transparente arriba, color de fondo abajo */}
      <div className="absolute inset-0 bg-gradient-to-b from-arena/0 via-arena/30 to-arena" aria-hidden="true" />
    </div>
  );
}

// ---------- Borde de espuma ----------
// En vez de una curva lisa, el color de la página se deshace en burbujas y gotas, como el spray
// blanco que rompe en la foto de la ola. Posiciones pseudoaleatorias con semilla fija: siempre igual.
const ANCHO_ESPUMA = 1600;
function azar(semilla: number) {
  let x = semilla;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}
const lineaEspuma = (x: number) => 64 + 15 * Math.sin(x / 170) + 8 * Math.sin(x / 57 + 1.3);
const ESPUMA = (() => {
  const r = azar(20261114);
  const burbujas: { x: number; y: number; r: number }[] = [];
  for (let x = -10; x <= ANCHO_ESPUMA + 10; x += 9 + r() * 10) {
    burbujas.push({ x, y: lineaEspuma(x) + (r() * 18 - 6), r: 5 + r() * r() * 22 });
  }
  const gotas: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < 260; i++) {
    const x = r() * ANCHO_ESPUMA;
    const lejos = r() * r(); // la mayoría cerca del borde, pocas más abajo
    gotas.push({ x, y: lineaEspuma(x) + 14 + lejos * 70, r: 0.8 + r() * 3.6 * (1 - lejos), o: 0.35 + (1 - lejos) * 0.55 });
  }
  let d = `M0 0 H${ANCHO_ESPUMA} V${lineaEspuma(ANCHO_ESPUMA).toFixed(1)}`;
  for (let x = ANCHO_ESPUMA; x >= 0; x -= 20) d += ` L${x} ${lineaEspuma(x).toFixed(1)}`;
  return { burbujas, gotas, d: d + ' Z' };
})();

function BordeEspuma({ color, orilla = false }: { color: string; orilla?: boolean }) {
  const id = useId();
  return (
    <svg
      viewBox={`0 0 ${ANCHO_ESPUMA} ${orilla ? 190 : 160}`}
      preserveAspectRatio="xMidYMin slice"
      className={`-ml-1 block w-[calc(100%+8px)] ${orilla ? 'h-32 md:h-44' : 'h-28 md:h-36'}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={`${id}-suave`} x="-5%" y="-20%" width="110%" height="160%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <filter id={`${id}-nitida`} x="-5%" y="-20%" width="110%" height="160%">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
        <filter id={`${id}-gota`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
      </defs>
      {/* Gotas de spray sobre la foto */}
      {!orilla && <g fill="#ffffff" filter={`url(#${id}-gota)`}>
        {ESPUMA.gotas.map((g, i) => (
          <circle key={i} cx={g.x} cy={g.y} r={g.r} opacity={g.o} />
        ))}
      </g>}
      {orilla ? (
        // Orilla: igual que la espuma original (cuerpo blanco con burbujas de varios tamaños y gotas
        // de spray sobre la foto), y por encima la arena con un borde nítido algo más arriba: entre
        // las dos queda la banda de espuma que llega a la playa
        <>
          <g fill="#ffffff" filter={`url(#${id}-suave)`} transform="translate(0 24)">
            <path d={ESPUMA.d} />
            {ESPUMA.burbujas.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} />
            ))}
          </g>
          <g fill="#ffffff" filter={`url(#${id}-gota)`} transform="translate(0 24)">
            {ESPUMA.gotas.map((g, i) => (
              <circle key={i} cx={g.x} cy={g.y} r={g.r} opacity={g.o} />
            ))}
          </g>
          <path d={ESPUMA.d} fill={color} filter={`url(#${id}-nitida)`} />
        </>
      ) : (
        /* Cuerpo de espuma: el color de la página con borde de burbujas */
        <g fill={color} filter={`url(#${id}-suave)`}>
          <path d={ESPUMA.d} />
          {ESPUMA.burbujas.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} />
          ))}
        </g>
      )}
    </svg>
  );
}

/**
 * Franja de foto a todo color, sin texto: un respiro visual entre secciones.
 * Arriba se funde con el fondo de la página; abajo recibe `children` (el borde de ola de la
 * sección siguiente), que se dibuja POR ENCIMA de la foto, así la foto queda bajo el agua.
 */
export function FranjaFoto({ nombre, children, colorArriba = '#E6ECE9', orilla = false }: { nombre: NombreFondo; children?: ReactNode; colorArriba?: string; orilla?: boolean }) {
  return (
    <div className="relative h-72 overflow-clip sm:h-80 md:h-[28rem]">
      {/* Parallax: la foto es más alta que la franja y se desplaza más lento que la página al bajar
          (animación ligada al scroll, solo CSS; donde no se soporta, queda quieta) */}
      <div className="franja-parallax absolute inset-x-0 -bottom-[14%] -top-[14%]">
        <FotoFondo nombre={nombre} />
      </div>
      {/* Arriba, el color de la página se deshace en espuma y gotas sobre la foto, como el spray
          de la ola que rompe en la imagen */}
      <div className="absolute inset-x-0 -top-1" aria-hidden="true">
        <BordeEspuma color={colorArriba} orilla={orilla} />
      </div>
      {children && <div className="absolute inset-x-0 bottom-0">{children}</div>}
    </div>
  );
}
