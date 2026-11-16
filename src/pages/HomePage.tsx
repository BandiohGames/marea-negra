import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIAS, FAQ, INSTRUCTORES, PROGRAMAS } from '../data';
import { AnchoEstable, Seccion, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { DivisorOla } from '../components/Olas';
import { GEOMETRIA } from '../components/FondoPortada';
import { HeroEditorial } from '../components/HeroEditorial';
import { PizarraDelDia } from '../components/Pizarra';
import { AntesDeIr } from '../components/AntesDeIr';
import { OlaSurfista } from '../components/Fondos';
import { CierreReserva } from '../components/CierreReserva';
import { Pregunta } from '../components/Pregunta';

// Buscador en forma de frase: "Quiero arrendar una tabla de tipo Fish".
function BuscadorRapido() {
  const navigate = useNavigate();
  const { t } = useIdioma();
  const [que, setQue] = useState<'tabla' | 'clase'>('tabla');
  const [categoria, setCategoria] = useState('Todas');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');

  function buscar(e: FormEvent) {
    e.preventDefault();
    if (que === 'clase') navigate(`/escuela?nivel=${encodeURIComponent(nivel)}`);
    else navigate(categoria === 'Todas' ? '/tablas' : `/tablas?categoria=${encodeURIComponent(categoria)}`);
  }

  const selectFrase =
    // Espacio para completar la frase (no una caja): línea gruesa abajo, como un formulario de papel
    'min-h-12 max-w-full rounded-none border-0 border-b-[3px] border-copihue bg-transparent py-1 pl-1 font-display text-[1.25rem] font-extrabold text-copihue-oscuro transition-colors hover:border-tinta hover:bg-tinta/[0.04] md:text-[1.625rem] xl:text-[1.375rem]';

  // "de tipo [fish]" o "para nivel [principiante]". La copia fantasma solo mide: no se enfoca ni se lee.
  function selectorSegundo(modo: 'tabla' | 'clase', fantasma: boolean) {
    const sel = `${selectFrase} ${fantasma ? '' : 'w-full'}`;
    const extra = fantasma ? { tabIndex: -1, disabled: true } : {};
    return modo === 'tabla' ? (
      <select className={sel} value={categoria} onChange={(e) => setCategoria(e.target.value)} {...extra}>
        <option value="Todas">{t('cualquiera')}</option>
        {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{t(c.id)}</option>)}
      </select>
    ) : (
      <select className={sel} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)} {...extra}>
        <option value="Principiante">{t('Principiante').toLowerCase()}</option>
        <option value="Intermedio">{t('Intermedio').toLowerCase()}</option>
        <option value="Avanzado">{t('Avanzado').toLowerCase()}</option>
      </select>
    );
  }

  return (
    // En pantallas anchas va todo en una línea: frase (con las dos cajas lado a lado) y botón.
    // Para que quepa, la letra baja un poco en xl. Más angosto, el botón pasa debajo.
    <form onSubmit={buscar} aria-label={t('Buscador rápido')} className="flex flex-col items-start gap-6 xl:flex-row xl:items-center xl:justify-between">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-3 font-display text-[1.5rem] font-extrabold leading-tight md:text-[2rem] xl:flex-nowrap xl:gap-x-2.5 xl:text-[1.75rem]">
        <span>{t('Quiero')}</span>
        <label className="contents">
          <span className="sr-only">{t('¿Qué buscas hoy?')}</span>
          <select className={selectFrase} value={que} onChange={(e) => setQue(e.target.value as typeof que)}>
            <option value="tabla">{t('arrendar una tabla')}</option>
            <option value="clase">{t('tomar una clase')}</option>
          </select>
        </label>
        {/* La segunda mitad de la frase ocupa siempre el espacio de la más larga de las dos:
            cambiar "arrendar una tabla" por "tomar una clase" no mueve nada. */}
        <span className="flex min-w-0 max-w-full items-center gap-3">
          <AnchoEstable variantes={[t('de tipo'), t('para nivel')]} className="shrink-0 items-center whitespace-nowrap xl:justify-items-end">
            {que === 'tabla' ? t('de tipo') : t('para nivel')}
          </AnchoEstable>
          <label className="min-w-0">
            <span className="sr-only">{que === 'tabla' ? t('Tipo de tabla') : t('Tu nivel')}</span>
            <AnchoEstable variantes={[selectorSegundo('tabla', true), selectorSegundo('clase', true)]} className="w-full [grid-template-columns:minmax(0,max-content)]">
              {selectorSegundo(que, false)}
            </AnchoEstable>
          </label>
        </span>
      </p>
      <button type="submit" className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-md bg-copihue px-8 xl:px-6 text-[1.0625rem] font-bold text-espuma hover:bg-copihue-oscuro">
        <AnchoEstable variantes={[t('Ver tablas'), t('Ver clases')]} className="justify-items-center">
          {que === 'tabla' ? t('Ver tablas') : t('Ver clases')}
        </AnchoEstable>
        <ArrowRight size={20} aria-hidden="true" />
      </button>
    </form>
  );
}

/** Arena clara de la playa (la misma de la portada con foto, capas y recortes). */
const ARENA_PLAYA = GEOMETRIA.arena;


/** Cosas de playa en la arena, en los bordes donde no tapan nada: fotos reales recortadas (Unsplash,
 *  ver /creditos), vistas desde arriba como la arena. Quedan bajo las sombras de las palmeras.
 *  Pocas y chicas, en grupitos con piedras. Solo desde tablet (los de arriba, desde xl). */
const DETALLES: { src: string; clase: string; ancho: number; giro: number }[] = [
  // arriba, junto al buscador y al título (solo en pantallas anchas: ahí sobra margen)
  { src: 'concha-rayada', clase: 'hidden xl:block left-[3vw] top-[52px]', ancho: 34, giro: -38 },
  { src: 'piedra-2', clase: 'hidden xl:block left-[8.5vw] top-[96px]', ancho: 18, giro: 0 },
  { src: 'piedra-4', clase: 'hidden xl:block left-[1.5vw] top-[132px]', ancho: 13, giro: 40 },
  { src: 'estrellita-1', clase: 'hidden xl:block right-[8vw] top-[34px]', ancho: 30, giro: 18 },
  { src: 'piedra-1', clase: 'hidden xl:block right-[1.8vw] top-[66px]', ancho: 26, giro: -10 },
  { src: 'estrella-blanca', clase: 'hidden xl:block right-[2.5vw] top-[150px]', ancho: 86, giro: -22 },
  // abajo, en la franja de arena entre la pizarra y la orilla
  { src: 'estrella-naranja', clase: 'left-[4vw] bottom-[16px]', ancho: 98, giro: -16 },
  { src: 'piedra-3', clase: 'left-[12.5vw] bottom-[44px]', ancho: 15, giro: 0 },
  { src: 'concha-rayada', clase: 'left-[19vw] bottom-[24px]', ancho: 38, giro: 62 },
  { src: 'concha-naranja', clase: 'right-[22vw] bottom-[34px]', ancho: 30, giro: -28 },
  { src: 'estrellita-1', clase: 'right-[15vw] bottom-[54px]', ancho: 24, giro: 47 },
  { src: 'chancla', clase: 'right-[6vw] bottom-[4px]', ancho: 50, giro: 72 },
];
function DetallesPlaya() {
  return (
    <div className="detalles-playa pointer-events-none absolute inset-0 z-0 hidden select-none md:block" aria-hidden="true">
      {DETALLES.map((x) => (
        <img
          key={x.src + x.clase}
          src={`/fotos/playa/${x.src}.webp`}
          alt=""
          loading="lazy"
          decoding="async"
          className={`absolute ${x.clase.includes('hidden') ? '' : 'block'} ${x.clase}`}
          // sombra de contacto corta, con la luz desde arriba a la izquierda (como el resto de la arena)
          style={{ width: x.ancho, transform: `rotate(${x.giro}deg)`, filter: 'drop-shadow(1px 2px 1px rgba(80,55,30,0.35)) drop-shadow(2px 4px 4px rgba(80,55,30,0.18))' }}
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  const { t } = useIdioma();

  return (
    <>
      <HeroEditorial />
      {/* La playa sigue: el buscador y la pizarra están en la misma arena que el rack (sin corte). */}
      <div
        className="relative overflow-clip"
        style={{ backgroundColor: ARENA_PLAYA }}
      >
        {/* Grano de arena (granos claros y oscuros + manchas, tile de 512 px sin costuras); aparece de
            a poco para no marcar dónde termina la portada */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
          style={{
            backgroundImage: 'url(/fotos/recortes/grano-arena.webp)',
            // punto medio: visible pero sin ruido
            opacity: 0.5,
            // entra despacio desde la arena de la portada y se apaga antes de la orilla de la ola
            // (esa arena no tiene grano): así no se ve corte ni arriba ni abajo
            maskImage: 'linear-gradient(180deg, transparent, #000 320px, #000 calc(100% - 220px), transparent)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 320px, #000 calc(100% - 220px), transparent)',
          }}
        />
        <DetallesPlaya />
        {/* Capas: cosas de playa (z-0) < buscador y pizarra (z-[1]); las sombras de palmera van dentro de la pizarra */}
        <div className="relative z-[1]">
          {/* El buscador va pegado a la pizarra: es su antesala, sin un vacío entre medio */}
          <Seccion className="pb-6 md:pb-8">
            <BuscadorRapido />
          </Seccion>

          {/* Las condiciones del día y la tabla recomendada (en vez de los clásicos "tres pasos") */}
          <PizarraDelDia />
        </div>
      </div>

      {/* Respiro visual: una ola a todo color entre la pizarra y la escuela. Arriba la arena se
          deshace en la espuma de la foto (la orilla). El borde de ola verde de la escuela va montado
          sobre la foto, así la foto queda siempre bajo el agua. */}
      <OlaSurfista colorArriba={ARENA_PLAYA}>
        <DivisorOla />
      </OlaSurfista>

      {/* Escuela */}
      <section className="bg-cochayuyo text-arena" aria-labelledby="titulo-escuela">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:pb-24">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
            <h2 id="titulo-escuela" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">{t('Aprende con quien conoce la costa')}</h2>
            <p className="text-arena/85">{t('Todos los programas incluyen lycra y tabla.')}</p>
          </div>
          {/* Los programas como un camino (de la espuma a la pared), no como cuatro tarjetas iguales.
              Escritorio: paradas sobre una línea de ola. Celular: el camino baja en vertical. */}
          <div className="relative mt-12">
            <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="pointer-events-none absolute left-0 top-[1.125rem] hidden h-10 -translate-y-1/2 lg:block" style={{ width: 'calc(75% + 1.5rem)' }} aria-hidden="true">
              <path d="M0 20 Q 75 2 150 20 T 300 20 T 450 20 T 600 20 T 750 20 T 900 20 T 1050 20 T 1200 20" fill="none" stroke="#F4B63F" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className="relative ml-[1.1rem] grid gap-8 border-l-2 border-dashed border-sol/60 pl-7 md:ml-0 md:grid-cols-2 md:gap-x-6 md:border-0 md:pl-0 lg:grid-cols-4">
              {PROGRAMAS.map((p, i) => (
                <li key={p.slug} className="relative">
                  <span className="absolute -left-[2.85rem] top-0 flex h-9 w-9 items-center justify-center rounded-full bg-sol font-display text-[1rem] font-black text-tinta ring-4 ring-cochayuyo md:static" aria-hidden="true">{i + 1}</span>
                  <Link to={`/reservar?tipo=clase&ref=${p.slug}`} className="group mt-0 block md:mt-5">
                    <span className="ancho-condensado block text-[0.9375rem] font-bold text-sol">{t(p.nivel)}</span>
                    <span className="mt-1 block font-display text-[1.25rem] font-extrabold leading-tight group-hover:text-sol">{t(p.nombre).replace(/(\d)-(\w)-(\d)/g, '$1‑$2‑$3')}</span>
                    <span className="mt-1 block text-[0.9375rem] text-arena/80">{p.duracionMin} min, {t(p.modalidad).toLowerCase()}</span>
                    <span className="mt-3 inline-block text-[0.875rem] font-bold underline decoration-sol decoration-2 underline-offset-4">{t('Reservar clase')}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
          {/* Quiénes enseñan, dentro de la escuela (antes era una sección aparte) */}
          <div className="mt-10 border-t border-arena/20 pt-8">
            <h3 className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t('Quiénes te enseñan')}</h3>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {INSTRUCTORES.map((i) => (
                <li key={i.nombre} className="flex items-center gap-4">
                  <span className="ancho-max flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sol text-[1.125rem] font-black text-tinta" aria-hidden="true">
                    {t(i.nombre).trim().slice(-1)}
                  </span>
                  <p className="text-[0.9375rem] leading-snug text-arena/85">
                    <span className="block font-display text-[1.0625rem] font-extrabold text-arena">{t(i.nombre)}</span>
                    {t(i.rol)}, {i.anios} {t('años')}. {t(i.idiomas)}.
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <Link to="/escuela" className="mt-10 inline-flex min-h-12 items-center rounded-md border-2 border-arena px-6 font-bold hover:bg-arena hover:text-cochayuyo">
            {t('Ver clases y horarios')}
          </Link>
        </div>
      </section>

      {/* Lo práctico: plano de la playa, qué incluye y qué traer (en vez de testimonios inventados) */}
      <AntesDeIr />

      {/* Preguntas */}
      <Seccion className="border-t border-linea">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Titulo>{t('Lo que más nos preguntan')}</Titulo>
            <Link to="/preguntas-frecuentes" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 hover:decoration-copihue">
              {t('Todas las preguntas')}
            </Link>
          </div>
          <div className="divide-y divide-linea border-y border-linea">
            {FAQ.slice(0, 3).map((f) => (
              <Pregunta key={f.p} pregunta={t(f.p)} className="py-1">
                <p>{t(f.r)}</p>
              </Pregunta>
            ))}
          </div>
        </div>
      </Seccion>

      {/* Cierre: cómo se ve una reserva de verdad */}
      <CierreReserva />
    </>
  );
}
