import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PIZARRA, TABLAS, type NivelSurf } from '../data';
import { useIdioma } from '../i18n/idioma';
import { nombreTabla, useEstatura, useUnidades } from '../lib/estatura';
import { cardinal, DESDE_H, HASTA_H, mejorVentana, notaDelDia, PLAYA, puntajeHora, usePronostico, veredicto, type Cielo, type Confianza, type DiaPronostico, type NivelVeredicto, type Veredicto } from '../lib/pronostico';
import { TuYLaTabla } from './Silueta';
import { btnPrimario, Comparacion, Segmentos } from './ui';

const NIVELES: readonly (readonly [NivelSurf, string])[] = [
  ['Principiante', 'Principiante'],
  ['Intermedio', 'Intermedio'],
  ['Avanzado', 'Avanzado'],
];

// Colores de tiza (sobre la pizarra verde-negra todos superan 7:1)
const TIZA = '#f2efe6';
const TIZA_AMARILLA = '#f6d97c';
const TIZA_CELESTE = '#a9dcec';

// Superficie: verde pizarra con polvo de tiza (manchas suaves + grano)
const GRANO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
export const SUPERFICIE = {
  backgroundColor: '#24322e',
  backgroundImage: `${GRANO}, radial-gradient(ellipse 40% 30% at 18% 22%, rgba(255,255,255,0.07), transparent 70%), radial-gradient(ellipse 35% 28% at 78% 70%, rgba(255,255,255,0.06), transparent 70%), radial-gradient(ellipse 60% 18% at 50% 96%, rgba(255,255,255,0.08), transparent 70%)`,
};
// Marco de madera
export const MADERA = {
  // Madera real gastada por el sol (foto CC0, ver CREDITOS.md), con canto iluminado arriba y sombra abajo
  backgroundColor: '#6e4a30',
  backgroundImage: 'url(/fotos/fondos/madera-marco.webp)',
  // una sola imagen sin repetir (no hay costuras) y a tamaño real: la veta se ve como en una tabla
  // de verdad y la pizarra no parece gigante
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  boxShadow: 'inset 0 1px 0 rgba(255,235,205,0.35), inset 0 -2px 0 rgba(0,0,0,0.3), 0 18px 40px -20px rgba(15,42,48,0.6)',
};
const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Filtro que desordena un poco los bordes: el trazo parece de tiza y no de computador. */
export function FiltroTiza() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="tiza" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="ruido" />
        <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.6" />
      </filter>
    </svg>
  );
}

function IconoCielo({ cielo, className = '' }: { cielo: Cielo; className?: string }) {
  const parcial = cielo === 'parcial';
  const cx = parcial ? 14 : 20, cy = parcial ? 11 : 15;
  return (
    <svg viewBox="0 0 40 34" className={className} aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo} strokeWidth={2}>
        {(cielo === 'despejado' || parcial) && (
          <g>
            <circle cx={cx} cy={cy} r="6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
              const r = (a * Math.PI) / 180;
              return <line key={a} x1={cx + Math.cos(r) * 9} y1={cy + Math.sin(r) * 9} x2={cx + Math.cos(r) * 12} y2={cy + Math.sin(r) * 12} />;
            })}
          </g>
        )}
        {cielo !== 'despejado' && <path d="M10 26 h20 a6 6 0 0 0 -1 -12 a8 8 0 0 0 -15 2 a5 5 0 0 0 -4 10z" />}
        {(cielo === 'lluvia' || cielo === 'tormenta') && <path d="M14 29 l-2 3 M21 29 l-2 3 M28 29 l-2 3" />}
        {cielo === 'tormenta' && <path d="M21 26 l-3 4 h4 l-2 3" />}
        {cielo === 'neblina' && <path d="M8 29 h24 M11 32 h18" />}
      </g>
    </svg>
  );
}

function Puntos({ confianza }: { confianza: Confianza }) {
  const n = confianza === 'alta' ? 3 : confianza === 'media' ? 2 : 1;
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < n ? 'bg-[#f2efe6]' : 'border border-[#f2efe6]/50'}`} />)}
    </span>
  );
}

/** Franja del día (06–20 h) dibujada con tiza: viento hora a hora, olas, marea y la mejor ventana. */
function VentanaDelDia({ dia, esHoy }: { dia: DiaPronostico; esHoy: boolean }) {
  const { t, locale } = useIdioma();
  const u = useUnidades();
  // La franja se dibuja al ancho real de su caja (mínimo 640): el texto queda del mismo tamaño en
  // cualquier pantalla, en vez de agrandarse con el SVG.
  const caja = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(860);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(460, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const dec = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const IZQ = 78, DER = 14;
  const x = (h: number) => IZQ + ((h - DESDE_H) / (HASTA_H - DESDE_H)) * (W - IZQ - DER);
  const horas = Array.from({ length: HASTA_H - DESDE_H }, (_, i) => DESDE_H + i);
  const ventana = mejorVentana(dia);
  const aH = (s: string) => { const [h, m] = s.split(':').map(Number); return h + (m || 0) / 60; };
  // Marea: solo el tramo visible
  const nv = horas.concat(HASTA_H).map((h) => dia.nivel[h] ?? 0);
  const nmin = Math.min(...dia.nivel), nmax = Math.max(...dia.nivel), nr = Math.max(0.05, nmax - nmin);
  const yM = (v: number) => 150 + (1 - (v - nmin) / nr) * 34;
  const ruta = nv.map((v, i) => `${i ? 'L' : 'M'}${x(DESDE_H + i).toFixed(1)} ${yM(v).toFixed(1)}`).join(' ');
  const ahora = new Date(); const hAhora = ahora.getHours() + ahora.getMinutes() / 60;
  const mph = u === 'imperial';
  const etiquetaFila = (y: number, texto: string) => <text x={8} y={y} fill={TIZA_AMARILLA} fontSize="16.5" fontFamily="'Cabin Sketch', cursive" fontWeight="700">{texto}</text>;
  const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

  return (
    <div className="mt-6">
      <div className={`flex flex-wrap items-baseline gap-x-4 gap-y-1 ${MANO}`}>
        <span className={`text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>{t('Ventana del día')}</span>
        <span className="text-[1.25rem]">
          {ventana ? (
            <>{t('Mejor hora')}: <span className={`${SKETCH} text-[1.375rem]`}>{hh(ventana.desde)}–{hh(ventana.hasta)}</span> <FlechaMano /></>
          ) : (
            t(esHoy ? 'Hoy no hay una buena ventana: mucho viento del mar o poca ola.' : 'Ese día no hay una buena ventana: mucho viento del mar o poca ola.')
          )}
        </span>
        <span className="text-[1rem] text-[#f2efe6]/70">☼ {dia.salida} · ☾ {dia.puesta}</span>
      </div>
      {/* En el celular la franja se desliza; en pantallas anchas ocupa todo el ancho */}
      <div ref={caja} data-pista="pizarra-horas" className="pista-desliza -mx-1 mt-2 overflow-x-auto px-1 [scrollbar-width:thin]">
        <svg viewBox={`0 0 ${W} 212`} width={W} height={212} className="block" role="img" aria-label={ventana ? `${t('Mejor hora')}: ${hh(ventana.desde)}–${hh(ventana.hasta)}` : t(esHoy ? 'Hoy no hay una buena ventana: mucho viento del mar o poca ola.' : 'Ese día no hay una buena ventana: mucho viento del mar o poca ola.')}>
          {/* La mejor ventana, encerrada con tiza amarilla */}
          {ventana && (
            <rect filter="url(#tiza)" x={x(ventana.desde) - 2} y="6" width={x(ventana.hasta) - x(ventana.desde) + 4} height="182" rx="12" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2.4" strokeDasharray="7 5" />
          )}
          {etiquetaFila(40, t('Viento'))}
          {etiquetaFila(118, t('Olas'))}
          {etiquetaFila(172, t('Marea'))}
          {horas.map((h) => {
            const cx = (x(h) + x(h + 1)) / 2;
            const v = dia.vientoHora[h] ?? 0, g = dia.vientoDirHora[h] ?? 0;
            const terral = g >= 225 && g <= 340;
            const ola = dia.olasHora[h] ?? 0;
            // Escala fija 0–2,5 m: un día parejo se ve parejo
            const alto = Math.max(3, Math.min(1, ola / 2.5) * 46);
            return (
              <g key={h}>
                {/* Flecha hacia donde sopla; las de viento de tierra (terral), en amarillo */}
                <g filter="url(#tiza)" transform={`rotate(${g + 180} ${cx} 30)`} stroke={terral ? TIZA_AMARILLA : TIZA} strokeWidth="2.2" strokeLinecap="round" fill="none">
                  <path d={`M${cx} 41 V19 M${cx - 5} 25 L${cx} 19 L${cx + 5} 25`} />
                </g>
                <text x={cx} y={60} textAnchor="middle" fill={TIZA} fillOpacity="0.85" fontSize="14" fontFamily="'Patrick Hand', cursive">{mph ? Math.round(v * 0.6214) : v}</text>
                <rect filter="url(#tiza)" x={cx - 9} y={126 - alto} width="18" height={alto} rx="3" fill={TIZA_CELESTE} fillOpacity="0.75" />
                {h % 2 === 0 && <text x={cx} y={120 - alto} textAnchor="middle" fill={TIZA} fillOpacity="0.85" fontSize="13.5" fontFamily="'Patrick Hand', cursive">{u === 'imperial' ? dec.format(ola * 3.281) : dec.format(ola)}</text>}
              </g>
            );
          })}
          <text x={W - DER} y={60} textAnchor="end" fill={TIZA} fillOpacity="0.55" fontSize="11" fontFamily="'Patrick Hand', cursive" dy="-22">{mph ? 'mph' : 'km/h'}</text>
          <path d={ruta} filter="url(#tiza)" fill="none" stroke={TIZA_CELESTE} strokeWidth="2.2" strokeLinecap="round" />
          {dia.mareas.filter((m) => aH(m.hora) >= DESDE_H && aH(m.hora) <= HASTA_H).map((m) => {
            const hx = aH(m.hora), v = dia.nivel[Math.round(hx)] ?? 0;
            return (
              <g key={m.hora}>
                <circle cx={x(hx)} cy={yM(v)} r="3.4" fill={TIZA_CELESTE} />
                <text x={x(hx)} y={m.alto ? yM(v) - 8 : yM(v) + 16} textAnchor="middle" fill={TIZA} fontSize="14" fontFamily="'Patrick Hand', cursive">{m.alto ? '▲' : '▼'} {m.hora}</text>
              </g>
            );
          })}
          {horas.filter((h) => h % 2 === 0).concat(HASTA_H).map((h) => (
            <text key={h} x={x(h)} y={207} textAnchor="middle" fill={TIZA} fillOpacity="0.75" fontSize="14.5" fontFamily="'Patrick Hand', cursive">{String(h).padStart(2, '0')}</text>
          ))}
          {esHoy && hAhora > DESDE_H && hAhora < HASTA_H && (
            <g>
              <line x1={x(hAhora)} x2={x(hAhora)} y1="4" y2="192" stroke={TIZA_AMARILLA} strokeWidth="1.6" strokeDasharray="3 4" />
              <text x={x(hAhora)} y="200" textAnchor="middle" fill={TIZA_AMARILLA} fontSize="11" fontFamily="'Patrick Hand', cursive" dy="-2">{t('ahora')}</text>
            </g>
          )}
        </svg>
      </div>
      <p className={`mt-1 text-[0.9375rem] text-[#f2efe6]/70 ${MANO}`}>
        {t('Flechas: hacia dónde sopla el viento; en amarillo, viento de tierra (el mejor). Barras: altura de la ola.')}
      </p>
    </div>
  );
}

const MARCAS: Record<Veredicto, { color: string; texto: string; dibujo: string }> = {
  ideal: { color: '#bfe5a6', texto: 'Ideal', dibujo: 'M3 11 L8 16 L18 4' },
  cuidado: { color: TIZA_AMARILLA, texto: 'Con cuidado', dibujo: 'M2 11 C5 6 8 6 10 10 S15 15 18 9' },
  poca: { color: TIZA_CELESTE, texto: 'Poca ola', dibujo: 'M2 12 H18' },
  otro: { color: '#f4a9a1', texto: 'Mejor otro día', dibujo: 'M4 4 L16 16 M16 4 L4 16' },
};

/** ¿Me conviene ir?, por nivel. Tocar un nivel cambia la tarjeta de la tabla. */
function Veredictos({ dia, nivel, onNivel }: { dia: DiaPronostico; nivel: NivelSurf; onNivel: (n: NivelSurf) => void }) {
  const { t } = useIdioma();
  return (
    <div>
      <p className={`text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>{t('¿Me conviene ir?')}</p>
      <ul className="mt-2 space-y-1">
        {NIVELES.map(([n]) => {
          const v = veredicto(dia, n as NivelVeredicto);
          const m = MARCAS[v];
          return (
            <li key={n}>
              <button
                type="button"
                aria-pressed={nivel === n}
                onClick={() => onNivel(n)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left ${MANO} text-[1.1875rem] hover:bg-white/5 ${nivel === n ? 'bg-white/[0.07]' : ''}`}
              >
                <svg viewBox="0 0 20 20" className="h-6 w-6 shrink-0" aria-hidden="true">
                  <path filter="url(#tiza)" d={m.dibujo} fill="none" stroke={m.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="min-w-[7.5rem]">{t(n)}</span>
                <span style={{ color: m.color }}>{t(m.texto)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function IconoOla() {
  return (
    <svg viewBox="0 0 48 28" className="h-7 w-12" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo}>
        <path d="M3 22 c6 0 8 -16 18 -16 c7 0 9 8 4 10 c-3 1 -5 -2 -3 -4" />
        <path d="M3 26 c5 -2 9 -2 14 0 s9 2 14 0 s9 -2 14 0" />
      </g>
    </svg>
  );
}

/** Flecha que apunta hacia donde sopla el viento (viene de `deg`). */
function FlechaViento({ deg }: { deg: number }) {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo} transform={`rotate(${deg + 180} 16 16)`}>
        <path d="M16 27 V6 M9 12 L16 5 L23 12" />
      </g>
    </svg>
  );
}

function Termometro() {
  return (
    <svg viewBox="0 0 20 34" className="h-8 w-5" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo}>
        <path d="M7 22 V6 a3 3 0 0 1 6 0 V22 a6 6 0 1 1 -6 0z" />
        <path d="M10 26 V12" strokeWidth={3.4} />
      </g>
    </svg>
  );
}

export const MANO = "font-['Patrick_Hand',cursive]";
export const SKETCH = "font-['Cabin_Sketch',cursive] font-bold";

// ---------- Personalidad de pizarra: el monito, el tachón, la flecha y el borrador ----------
type Animo = 'espera' | 'surfea' | 'mira';

/** Qué hace el monito según el mar del día. */
function animoDelDia(d: DiaPronostico): Animo {
  if (d.cielo === 'tormenta') return 'mira';
  if (d.olasM < 0.6) return 'espera';
  if (d.olasM > 1.9 || veredicto(d, 'Intermedio') === 'otro') return 'mira';
  return 'surfea';
}
const FRASE: Record<Animo, string> = {
  espera: 'Hoy toca esperar la ola sentado en la tabla.',
  surfea: '¡A remar!',
  mira: 'Hoy el mar se mira desde la arena.',
};

/** Monito surfista dibujado a mano. Cambia con el mar; si llueve, le caen gotitas. */
export function Monito({ animo, llueve }: { animo: Animo; llueve: boolean }) {
  const l = { fill: 'none', stroke: TIZA, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 140 112" className="h-auto w-full" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)">
        {animo === 'surfea' && (
          <>
            {/* Ola con su rulo, tabla sobre la cara de la ola y el monito parado, brazos abiertos */}
            <path {...l} stroke={TIZA_CELESTE} d="M4 96 C28 96 36 46 74 38 C102 33 112 58 97 66 C88 70 82 61 89 57" />
            <path {...l} stroke={TIZA_CELESTE} d="M0 102 Q35 92 70 102 T140 102" />
            <path {...l} stroke={TIZA_AMARILLA} strokeWidth={3.4} d="M36 76 L76 62" />
            <circle {...l} cx="56" cy="36" r="5.5" />
            <path {...l} d="M56 42 L58 57 M43 47 L57 48 L71 43 M58 57 L49 68 M58 57 L66 65" />
            <path {...l} strokeWidth={1.8} d="M50 32 C52 29 58 28 61 31" />
          </>
        )}
        {animo === 'espera' && (
          <>
            {/* Mar planchado, monito sentado en la tabla esperando, sol y "z z" */}
            {/* Sentado en la tabla, con las piernas en el agua, como se espera la ola */}
            <path {...l} stroke={TIZA_AMARILLA} strokeWidth={3.4} d="M34 80 L106 80" />
            <circle {...l} cx="70" cy="50" r="5.5" />
            <path {...l} d="M70 56 L70 77 M70 62 L61 72 L64 79 M70 62 L79 72 L76 79" />
            <path {...l} d="M70 78 L60 92 M70 78 L82 92" />
            <path {...l} stroke={TIZA_CELESTE} d="M0 88 Q20 84 40 88 T80 88 T120 88 T160 88" />
            <circle {...l} stroke={TIZA_AMARILLA} cx="118" cy="20" r="8" />
            <path {...l} stroke={TIZA_AMARILLA} strokeWidth={1.8} d="M118 6 V2 M118 38 V34 M104 20 H100 M136 20 H132" />
            <text x="84" y="42" fill={TIZA} fontSize="14" fontFamily="'Patrick Hand', cursive">z</text>
            <text x="93" y="32" fill={TIZA} fontSize="11" fontFamily="'Patrick Hand', cursive">z</text>
          </>
        )}
        {animo === 'mira' && (
          <>
            {/* Ola grande al fondo; en la arena, el monito con la tabla en la mano, mirando */}
            <path {...l} stroke={TIZA_CELESTE} d="M58 92 C74 90 80 20 112 14 C134 10 140 40 126 46 C118 50 112 40 120 36" />
            <path {...l} stroke={TIZA_CELESTE} d="M50 98 Q90 90 140 98" />
            <path {...l} stroke="#e8c79a" d="M0 104 Q40 98 80 104" />
            <path {...l} stroke={TIZA_AMARILLA} strokeWidth={3.2} d="M20 46 C14 60 14 86 20 100 C26 86 26 60 20 46 Z" />
            <circle {...l} cx="38" cy="54" r="5.5" />
            <path {...l} d="M38 60 L38 80 M38 66 L24 70 M38 66 L46 72 M38 80 L32 100 M38 80 L44 100" />
            <text x="48" y="44" fill={TIZA_AMARILLA} fontSize="16" fontFamily="'Cabin Sketch', cursive" fontWeight="700">!!</text>
          </>
        )}
        {llueve && <path {...l} strokeWidth={1.8} stroke={TIZA_CELESTE} d="M14 8 l-3 6 M34 4 l-3 6 M54 10 l-3 6 M90 6 l-3 6 M108 34 l-3 6 M130 50 l-3 6" />}
      </g>
    </svg>
  );
}

/** Palabra tachada a mano (como quien corrige la pizarra en la mañana). */
function Tachado({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="relative mr-1.5 inline-block text-[#f2efe6]/60">
      {children}
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-[-4%] top-1/2 h-4 w-[108%] -translate-y-1/2" aria-hidden="true">
        <path filter="url(#tiza)" d="M2 12 C20 6 34 15 52 9 S82 6 98 10 M4 7 C30 14 60 4 96 13" fill="none" stroke={TIZA} strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    </span>
  );
}

/** Lo que el instructor había escrito antes de corregirlo (siempre lo contrario de lo que hay). */
function palabraCorregida(d: DiaPronostico) {
  if (d.olasM >= 1.3) return 'Mar chico';
  if (d.olasM < 0.7) return 'Buen swell';
  return 'Mar grande';
}

/** Restos de borrador: un dibujo viejo medio borrado, muy tenue, en un rincón. */

/** Flechita a mano que apunta hacia abajo, a la franja (junto a "Mejor hora"). */
function FlechaMano() {
  return (
    <svg viewBox="0 0 40 34" className="inline-block h-7 w-8 translate-y-2" aria-hidden="true">
      <path filter="url(#tiza)" d="M4 4 C20 2 32 10 26 26 M18 21 L26 28 L33 19" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const RANGO: Record<Veredicto, number> = { ideal: 3, cuidado: 2, poca: 1, otro: 0 };

/** Mejor día de la semana para un nivel: el mejor veredicto; a igualdad, la mejor hora del día y la confianza. */
function mejorDia(dias: DiaPronostico[], nivel: NivelVeredicto): number | null {
  const puntos = dias.map((d, i) => {
    const v = RANGO[veredicto(d, nivel)];
    if (v < 2) return -1;
    const horas = Array.from({ length: HASTA_H - DESDE_H }, (_, k) => puntajeHora(d, DESDE_H + k));
    return v * 10 + Math.max(...horas) - (d.confianza === 'baja' ? 1.5 : d.confianza === 'media' ? 0.5 : 0) - i * 0.01;
  });
  const max = Math.max(...puntos);
  return max < 0 ? null : puntos.indexOf(max);
}

/** Sombras de dos palmeras (fuera de la pantalla) sobre la pizarra y la arena que la rodea: van en
 *  un contenedor del mismo tamaño que el marco pero SIN recorte, así siguen por la arena.
 *  Se mecen con una animación de transform (barata). Van encima del pizarrón (z-10), sin tapar clics. */
function SombrasPalmeras() {
  const base = 'pointer-events-none absolute z-10 select-none mix-blend-multiply';
  return (
    <>
      <img src="/fotos/recortes/sombra-palmera.webp" alt="" aria-hidden="true" decoding="async"
        className={`sombra-palmera ${base} -right-[16%] -top-[22%] w-[62%] max-w-none opacity-[0.5]`} />
      <img src="/fotos/recortes/sombra-palmera-2.webp" alt="" aria-hidden="true" decoding="async"
        className={`sombra-palmera sombra-palmera-2 ${base} -left-[14%] -top-[12%] w-[52%] max-w-none opacity-[0.42]`} />
    </>
  );
}

export function PizarraDelDia() {
  const { t, locale, idioma, precio } = useIdioma();
  const u = useUnidades();
  const estatura = useEstatura();
  const { fuente, dias } = usePronostico();
  const [indice, setIndice] = useState(0);
  const [nivel, setNivel] = useState<NivelSurf>('Principiante');
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const imperial = u === 'imperial';
  const d = dias[Math.min(indice, dias.length - 1)];
  const estrella = mejorDia(dias, nivel as NivelVeredicto);
  const tabla = TABLAS.find((tb) => tb.slug === PIZARRA.recomendadas[nivel]) ?? TABLAS[0];

  const olas = imperial ? `${decimal.format(d.olasM * 3.281)} ft` : `${decimal.format(d.olasM)} m`;
  const viento = imperial ? `${Math.round(d.vientoKmh * 0.6214)} mph` : `${d.vientoKmh} km/h`;
  const agua = imperial ? `${Math.round(d.aguaC * 1.8 + 32)} °F` : `${d.aguaC} °C`;
  // La primera marea del día con luz (desde las 06:00); si no hay, la primera que haya
  const deDia = (alto: boolean) => d.mareas.find((m) => m.alto === alto && m.hora >= '06:00') ?? d.mareas.find((m) => m.alto === alto);
  const alta = deDia(true);
  const baja = deDia(false);
  const nombreDia = (i: number, fecha: string) => {
    if (i === 0) return t('Hoy');
    if (i === 1) return t('Mañana');
    return new Date(`${fecha}T12:00:00`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric' });
  };
  const fechaLarga = new Date(`${d.fecha}T12:00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const nombresCielo: Record<Cielo, string> = { despejado: 'Despejado', parcial: 'Parcial', nublado: 'Nublado', neblina: 'Neblina', lluvia: 'Lluvia', tormenta: 'Tormenta' };
  const nombresConfianza: Record<Confianza, string> = { alta: 'Confianza alta', media: 'Confianza media', baja: 'Confianza baja' };

  const datos = [
    { id: 'olas', etiqueta: t('Olas'), valor: olas, dibujo: <IconoOla />, detalle: t('Período {s} s, del {dir}').replace('{s}', String(d.periodoS)).replace('{dir}', cardinal(d.olasDir, idioma)) },
    {
      id: 'viento',
      etiqueta: t('Viento'),
      valor: viento,
      dibujo: <FlechaViento deg={d.vientoDir} />,
      detalle: `${t('Del {dir}').replace('{dir}', cardinal(d.vientoDir, idioma))}. ${d.terralHasta ? t('Terral hasta las {hora}').replace('{hora}', d.terralHasta) : t('Viento del mar')}`,
    },
    { id: 'marea', etiqueta: t('Marea alta'), valor: alta?.hora ?? '—', dibujo: null, detalle: baja ? t('Baja a las {hora}').replace('{hora}', baja.hora) : '' },
    { id: 'agua', etiqueta: t('Agua'), valor: agua, dibujo: <Termometro />, detalle: `${t('Lycra recomendada')} · UV ${d.uv}` },
  ];

  return (
    <section className="pb-14 pt-2 md:pb-32 md:pt-4" aria-labelledby="titulo-pizarra">
      <FiltroTiza />
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="titulo-pizarra" className="scroll-mt-32 font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">
          {t('La pizarra')}
        </h2>
        <p className="ancho-condensado max-w-md text-[0.9375rem] font-semibold text-roca sm:text-right">
          {fuente === 'ejemplo'
            ? t('Sin conexión al pronóstico: datos de ejemplo.')
            : t('Pronóstico real de {playa} ({zona}), playa de referencia. Fuente: Open-Meteo.').replace('{playa}', PLAYA.nombre).replace('{zona}', PLAYA.zona)}
        </p>
      </div>

      {/* Marco de madera */}
      {/* La pizarra se abre más que el resto de la página: llega casi a los bordes */}
      <div className="mx-auto mt-6 max-w-[104rem] px-2 sm:px-4 lg:px-6">
      {/* en celular/tablet la pizarra es tan alta que la sombra subiría hasta el buscador: ahí se
          recorta al marco, como antes */}
      <div className="relative overflow-hidden rounded-[10px] lg:overflow-visible">
      {/* sobre la pizarra y la arena: fuera del marco (que recorta), en una caja de su mismo tamaño */}
      <SombrasPalmeras />
      <div className="relative overflow-hidden rounded-[10px] p-2.5 sm:p-4" style={MADERA}>
        <div className="relative rounded-[6px] p-3 shadow-[0_0_0_2px_rgba(28,16,8,0.55),0_1px_0_3px_rgba(255,230,200,0.12),inset_0_4px_16px_rgba(0,0,0,0.7),inset_0_-1px_6px_rgba(0,0,0,0.35)] sm:p-6 md:px-8 md:py-6" style={{ ...SUPERFICIE, color: TIZA }}>
          {/* Desde lg: a la izquierda los días, la ventana, los datos, el veredicto y la nota; a la
              derecha la tabla del día a todo el alto (antes empezaba bajo los días y alargaba todo) */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[minmax(0,2.3fr)_minmax(0,0.95fr)]">
          <div className="min-w-0">
          {/* Días: escritos con tiza; el elegido, encerrado en un óvalo */}
          <div role="tablist" data-pista="pizarra-dias" aria-label={t('Día del pronóstico')} className="pista-desliza -mx-1 flex gap-1 overflow-x-auto px-1 pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-7 lg:overflow-visible">
            {dias.map((x, i) => (
              <button
                key={x.fecha}
                type="button"
                role="tab"
                aria-selected={i === indice}
                aria-label={`${nombreDia(i, x.fecha)}. ${t(nombresCielo[x.cielo])}. ${t('Olas')} ${decimal.format(x.olasM)} m: ${t(MARCAS[veredicto(x, nivel as NivelVeredicto)].texto)}. ${estrella === i ? t('Mejor día de la semana') + '. ' : ''}${t(nombresConfianza[x.confianza])}`}
                onClick={() => setIndice(i)}
                className={`relative flex min-h-[4.75rem] min-w-[5.5rem] shrink-0 flex-col lg:min-w-0 items-center justify-center gap-1 rounded-xl px-2 py-2 text-[1.125rem] leading-none hover:bg-white/5 ${MANO}`}
              >
                {i === indice && (
                  <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="pointer-events-none absolute left-1/2 top-0.5 h-[3.75rem] w-[6.25rem] -translate-x-1/2" aria-hidden="true">
                    <path filter="url(#tiza)" d="M50 4 C82 3 97 15 96 31 C95 48 74 57 48 56 C20 55 4 46 4 29 C5 13 24 4 54 6" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                <span className={`first-letter:uppercase ${i === indice ? 'text-[#f6d97c]' : ''}`}>{nombreDia(i, x.fecha)}</span>
                <IconoCielo cielo={x.cielo} className="h-6 w-8" />
                {/* C: la semana de un vistazo. Ola máxima del día (escala fija 0–2,5 m) con el color
                    del veredicto para el nivel elegido; la estrella marca el mejor día. */}
                <span className="relative mt-1 flex h-9 w-full items-end justify-center" aria-hidden="true">
                  <span className="absolute inset-x-3 bottom-0 border-b border-dashed border-[#f2efe6]/25" />
                  <svg viewBox="0 0 20 48" preserveAspectRatio="none" className="h-full w-5">
                    <rect filter="url(#tiza)" x="2" y={48 - Math.max(4, Math.min(1, x.olasM / 2.5) * 46)} width="16" height={Math.max(4, Math.min(1, x.olasM / 2.5) * 46)} rx="2.5" fill={MARCAS[veredicto(x, nivel as NivelVeredicto)].color} fillOpacity="0.85" />
                  </svg>
                  {estrella === i && (
                    <svg viewBox="0 0 24 24" className="absolute bottom-4 left-1/2 ml-3 h-5 w-5">
                      <path filter="url(#tiza)" d="M12 2 L14.8 8.6 L22 9.3 L16.5 14 L18.2 21 L12 17.3 L5.8 21 L7.5 14 L2 9.3 L9.2 8.6 Z" fill="none" stroke={TIZA_AMARILLA} strokeWidth="1.8" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="text-[0.9375rem] leading-none">{imperial ? `${decimal.format(x.olasM * 3.281)} ft` : `${decimal.format(x.olasM)} m`}</span>
                <Puntos confianza={x.confianza} />
              </button>
            ))}
          </div>
          <p className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.0625rem] text-[#f2efe6]/85 ${MANO}`}>
            <span className="first-letter:uppercase">{fechaLarga}</span>
            <span aria-hidden="true">·</span>
            <span>{t(nombresCielo[d.cielo])}, {imperial ? `${Math.round(d.tempC * 1.8 + 32)} °F` : `${d.tempC} °C`}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5"><Puntos confianza={d.confianza} /> {t(nombresConfianza[d.confianza])}</span>
          </p>

          {/* A: la ventana del día, a todo el ancho de la pizarra (en xl va en la columna de los datos,
              junto a la tabla del día: así la pizarra entera cabe con mucho menos scroll) */}
          <div className="xl:hidden">
            <VentanaDelDia dia={d} esHoy={indice === 0} />
          </div>

          <div className="mt-6 grid gap-8 xl:mt-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] xl:gap-8">
            {/* En pantallas anchas se reparte en tres columnas: datos, nota y tabla */}
            <div className="flex min-w-0 flex-col xl:contents">
              {/* xl: columna 1 = ventana + los cuatro datos, sin aire de más */}
              <div className="min-w-0">
              <div className="mb-4 hidden xl:block">
                <VentanaDelDia dia={d} esHoy={indice === 0} />
              </div>
              <dl className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8 xl:grid-cols-4 xl:gap-x-5 xl:gap-y-0">
                {datos.map((x) => (
                  <div key={x.id} className="min-w-0">
                    <dt className={`flex items-center gap-2 text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>
                      {x.etiqueta}
                      {x.dibujo && <span style={{ color: TIZA }}>{x.dibujo}</span>}
                    </dt>
                    <dd className={`mt-1 whitespace-nowrap text-[2.125rem] leading-none sm:text-[2.75rem] md:text-[3.25rem] xl:text-[2.125rem] ${SKETCH}`}>{x.valor}</dd>
                    <dd className={`mt-2 text-[1.0625rem] leading-snug text-[#f2efe6]/85 xl:mt-1 xl:text-[0.9375rem] xl:leading-tight ${MANO}`}>{x.detalle}</dd>
                  </div>
                ))}
              </dl>
              </div>
              <div className="mt-8 xl:mt-0 xl:border-l-2 xl:border-dashed xl:border-[#f2efe6]/25 xl:pl-8">
              {/* B: ¿me conviene ir?, por nivel */}
              <Veredictos dia={d} nivel={nivel} onNivel={setNivel} />
              <figure className="mt-7 xl:mt-6">
                <figcaption className={`text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>{t('Nota del instructor')}</figcaption>
                {/* El monito dibujado al lado de la nota, y su frase escrita a mano */}
                <div className="float-right ml-3 mt-1 w-32 text-center sm:w-44 xl:w-36">
                  <Monito animo={animoDelDia(d)} llueve={d.cielo === 'lluvia' || d.cielo === 'tormenta'} />
                  <p className={`-mt-1 text-[0.9375rem] leading-tight text-[#f2efe6]/80 ${MANO}`}>{t(FRASE[animoDelDia(d)])}</p>
                </div>
                <blockquote className={`mt-1 text-[1.25rem] leading-relaxed ${MANO}`}>
                  <Tachado>{t(palabraCorregida(d))}</Tachado>
                  {notaDelDia(d).map((k) => t(k).replace('{hora}', d.terralHasta ?? '')).join(' ')}
                </blockquote>
                <svg viewBox="0 0 300 10" preserveAspectRatio="none" className="clear-both mt-1 h-2.5 w-48" aria-hidden="true">
                  <path filter="url(#tiza)" d="M2 6 C60 2 120 8 180 4 S260 7 298 3" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2" strokeLinecap="round" />
                </svg>
              </figure>
              </div>
            </div>

          </div>
          </div>
          {/* La tabla recomendada: un papel pegado con cinta sobre la pizarra */}
            <div className="relative mt-8 flex min-w-0 rotate-[0.8deg] flex-col lg:mt-2 rounded-[3px] bg-[#fffaf2] p-3.5 text-tinta shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] sm:p-5">
              <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#efe3c4]/85 shadow-sm" />
              <p className="font-display text-[1.25rem] font-extrabold">{t('La tabla del día')}</p>
              <p className="text-[0.875rem] text-roca">{t('Según tu nivel')}</p>
              <Segmentos nombre="nivel-pizarra" valor={nivel} opciones={NIVELES} onChange={setNivel} />
              <div className="mt-4 flex items-end gap-4">
                <span className="flex h-[124px] w-[68px] shrink-0 items-end">
                  <TuYLaTabla tabla={tabla} estatura={estatura} pxPorCm={0.42} />
                </span>
                <div className="min-w-0 pb-1">
                  <p className="font-display text-[1.25rem] font-extrabold leading-tight">{nombreTabla(tabla, u)}</p>
                  <p className="mt-1 text-[0.9375rem] font-semibold text-copihue-oscuro">
                    <Comparacion tabla={tabla} />
                  </p>
                </div>
              </div>
              <p className="mt-3 min-h-[3rem] text-[0.9375rem] text-roca xl:min-h-0">{t(PIZARRA.porque[nivel])}</p>
              {/* Su ficha en corto, como notas en el papel: llena el alto de la pizarra con datos útiles */}
              <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 text-[0.9375rem]">
                {[
                  [t('Medidas'), u === 'metrico' ? `${tabla.largoCm} × ${tabla.anchoCm} cm` : `${tabla.largo} × ${tabla.ancho}`],
                  [t('Volumen'), `${tabla.litros} L`],
                  [t('Ola ideal'), t(tabla.olaIdeal)],
                  [t('Medio día'), precio(tabla.precioMedioDia)],
                  [t('Día completo'), precio(tabla.precioDia)],
                ].map(([k, v]) => (
                  <div key={k} className="col-span-2 grid grid-cols-subgrid border-b border-dashed border-tinta/20 py-1.5 last:border-0">
                    <dt className="text-roca">{k}</dt>
                    <dd className="text-right font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link to={`/tablas/${tabla.slug}`} className={`${btnPrimario} mt-6 lg:mt-auto`}>{t('Ver esta tabla')}</Link>
            </div>
          </div>
          {/* Notas de lectura al pie, en una línea (antes ocupaban espacio arriba) */}
          <p className={`mt-5 text-[0.9375rem] text-[#f2efe6]/65 ${MANO}`}>
            {t('Barras: la ola más alta de cada día, con el color de «¿Me conviene ir?» para nivel {nivel}.').replace('{nivel}', t(nivel).toLowerCase())}
            {estrella !== null && <> {t('La estrella marca el mejor día.')}</>}
          </p>
        </div>
      </div>
      </div>
      </div>
    </section>
  );
}
