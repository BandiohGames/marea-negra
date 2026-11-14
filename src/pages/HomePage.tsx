import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CATEGORIAS, FAQ, INSTRUCTORES, PROGRAMAS } from '../data';
import { AnchoEstable, Seccion, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { DivisorOla } from '../components/Olas';
import { HeroEditorial } from '../components/HeroEditorial';
import { PizarraDelDia } from '../components/Pizarra';
import { AntesDeIr } from '../components/AntesDeIr';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { IconoWhatsApp } from '../components/IconoWhatsApp';
import { FotoFondo, FranjaFoto } from '../components/Fondos';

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
    'min-h-12 max-w-full rounded-full border-2 border-tinta bg-espuma py-1 pl-4 font-display text-[1.25rem] font-extrabold text-tinta md:text-[1.625rem] xl:text-[1.375rem]';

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
      <button type="submit" className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-copihue px-8 xl:px-6 text-[1.0625rem] font-bold text-espuma hover:bg-copihue-oscuro">
        <AnchoEstable variantes={[t('Ver tablas'), t('Ver clases')]} className="justify-items-center">
          {que === 'tabla' ? t('Ver tablas') : t('Ver clases')}
        </AnchoEstable>
        <ArrowRight size={20} aria-hidden="true" />
      </button>
    </form>
  );
}

export default function HomePage() {
  const { t } = useIdioma();

  return (
    <>
      <HeroEditorial />

      <Seccion>
        <BuscadorRapido />
      </Seccion>

      {/* Las condiciones del día y la tabla recomendada (en vez de los clásicos "tres pasos") */}
      <PizarraDelDia />

      {/* Respiro visual: una ola a todo color entre la pizarra y la escuela. El borde de ola verde
          de la escuela va montado sobre la foto, así la foto queda siempre bajo el agua. */}
      <FranjaFoto nombre="franja">
        <DivisorOla color="#1F4A3D" />
      </FranjaFoto>

      {/* Escuela */}
      <section className="bg-cochayuyo text-arena" aria-labelledby="titulo-escuela">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:pb-24">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
            <h2 id="titulo-escuela" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">{t('Aprende con quien conoce la costa')}</h2>
            <p className="text-arena/85">{t('Todos los programas incluyen lycra y tabla. Tú solo llegas con ganas de remar.')}</p>
          </div>
          <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4" data-revelar-grupo>
            {PROGRAMAS.map((p) => (
              <li key={p.slug} data-revelar>
                <Link to={`/reservar?tipo=clase&ref=${p.slug}`} className="flex h-full flex-col rounded-2xl border border-arena/25 p-5 transition-colors hover:border-sol hover:bg-arena/5">
                  <span className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t(p.nivel)}</span>
                  <span className="mt-1 font-display text-[1.125rem] font-extrabold">{t(p.nombre)}</span>
                  <span className="mt-1 text-[0.9375rem] text-arena/80">{p.duracionMin} min, {t(p.modalidad).toLowerCase()}</span>
                  <span className="mt-auto pt-4 text-[0.875rem] font-bold underline decoration-sol decoration-2 underline-offset-4">{t('Reservar clase')}</span>
                </Link>
              </li>
            ))}
          </ul>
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
          <Link to="/escuela" className="mt-10 inline-flex min-h-12 items-center rounded-full border-2 border-arena px-6 font-bold hover:bg-arena hover:text-cochayuyo">
            {t('Ver clases y horarios')}
          </Link>
        </div>
      </section>

      {/* Lo práctico: plano de la playa, qué incluye y qué traer (en vez de testimonios inventados) */}
      <AntesDeIr />

      {/* Preguntas */}
      <Seccion className="border-t border-linea">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div data-revelar>
            <Titulo>{t('Lo que más nos preguntan')}</Titulo>
            <Link to="/preguntas-frecuentes" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold underline decoration-2 underline-offset-4 hover:decoration-copihue">
              {t('Todas las preguntas')}
            </Link>
          </div>
          <div data-revelar style={{ '--i': 1 } as React.CSSProperties} className="divide-y divide-linea border-y border-linea">
            {FAQ.slice(0, 3).map((f) => (
              <details key={f.p} className="group py-2">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-bold [&::-webkit-details-marker]:hidden">
                  {t(f.p)}
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-tinta text-[1.25rem] leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-4 pt-1 text-roca">{t(f.r)}</p>
              </details>
            ))}
          </div>
        </div>
      </Seccion>

      {/* Cierre */}
      <section className="relative isolate overflow-hidden bg-copihue text-espuma" aria-labelledby="titulo-cierre">
        {/* Foto teñida en rojo (duotono): en blanco y negro y multiplicada sobre el copihue, así
            sigue siendo de la paleta; un degradado deja el lado del texto en rojo pleno. */}
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <FotoFondo nombre="cierre" decorativa className="opacity-55 mix-blend-multiply [filter:grayscale(1)_contrast(1.15)]" />
          <div className="absolute inset-0 bg-gradient-to-r from-copihue via-copihue/70 to-copihue/10" />
        </div>
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <h2 data-revelar id="titulo-cierre" className="ancho-max text-[2.25rem] font-black leading-[0.95] tracking-[-0.03em] md:text-[3.5rem]">{t('¿Listo para el agua?')}</h2>
          <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-[1.0625rem] text-espuma/90">{t('Reserva tu tabla o tu clase en un par de minutos. Te respondemos con tu código de seguimiento.')}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/tablas" className="inline-flex min-h-12 items-center justify-center rounded-full bg-espuma px-6 text-[0.9375rem] font-bold text-copihue-oscuro hover:bg-arena">{t('Elegir mi tabla')}</Link>
              <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-espuma px-6 text-[0.9375rem] font-bold text-espuma hover:bg-espuma hover:text-copihue-oscuro">
                <IconoWhatsApp size={20} /> {t('Escribir por WhatsApp')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
