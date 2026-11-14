import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { CATEGORIAS, FAQ, INSTRUCTORES, PROGRAMAS, TESTIMONIOS } from '../data';
import { AnchoEstable, Seccion, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { DivisorOla } from '../components/Olas';
import { HeroEditorial } from '../components/HeroEditorial';
import { enlaceWhatsApp } from '../lib/whatsapp';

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
        <span className="flex items-center gap-3">
          <AnchoEstable variantes={[t('de tipo'), t('para nivel')]} className="justify-items-end">
            {que === 'tabla' ? t('de tipo') : t('para nivel')}
          </AnchoEstable>
          <label className="min-w-0">
            <span className="sr-only">{que === 'tabla' ? t('Tipo de tabla') : t('Tu nivel')}</span>
            <AnchoEstable variantes={[selectorSegundo('tabla', true), selectorSegundo('clase', true)]} className="w-full">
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

const PASOS = [
  { t: 'Elige tu tabla y tus fechas', d: 'Mira la ficha técnica, el volumen en litros y el precio por día en CLP.' },
  { t: 'Agrega el traje si lo necesitas', d: 'Traje de neopreno 4/3 mm y botines, con talla que indicas al reservar.' },
  { t: 'Retira en la arena', d: 'Te confirmamos la solicitud, pagas en el local y sales al agua.' },
];

export default function HomePage() {
  const { t } = useIdioma();

  return (
    <>
      <HeroEditorial />

      <Seccion>
        <BuscadorRapido />
      </Seccion>

      {/* Cómo funciona: es una secuencia real, por eso va numerada */}
      <Seccion className="border-t border-linea">
        <Titulo>{t('Tres pasos, sin llamadas')}</Titulo>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {PASOS.map((p, i) => (
            <li key={p.t} className="grid grid-cols-[auto_1fr] gap-x-4">
              <span className="ancho-max row-span-2 text-[3.5rem] font-black leading-[0.85] text-copihue" aria-hidden="true">{i + 1}</span>
              <h3 className="font-display text-[1.25rem] font-extrabold leading-[1.2]">{t(p.t)}</h3>
              <p className="mt-2 text-roca">{t(p.d)}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {/* Escuela */}
      <div className="bg-arena">
        <DivisorOla color="#1F4A3D" />
      </div>
      <section className="bg-cochayuyo text-arena" aria-labelledby="titulo-escuela">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 md:pb-24">
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-end">
            <h2 id="titulo-escuela" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">{t('Aprende con quien conoce la costa')}</h2>
            <p className="text-arena/85">{t('Todos los programas incluyen traje y tabla. Tú solo llegas con ganas de remar.')}</p>
          </div>
          <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {PROGRAMAS.map((p) => (
              <li key={p.slug}>
                <Link to={`/reservar?tipo=clase&ref=${p.slug}`} className="flex h-full flex-col rounded-2xl border border-arena/25 p-5 transition-colors hover:border-sol hover:bg-arena/5">
                  <span className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t(p.nivel)}</span>
                  <span className="mt-1 font-display text-[1.125rem] font-extrabold">{t(p.nombre)}</span>
                  <span className="mt-1 text-[0.9375rem] text-arena/80">{p.duracionMin} min, {t(p.modalidad).toLowerCase()}</span>
                  <span className="mt-auto pt-4 text-[0.875rem] font-bold underline decoration-sol decoration-2 underline-offset-4">{t('Reservar clase')}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/escuela" className="mt-10 inline-flex min-h-12 items-center rounded-full border-2 border-arena px-6 font-bold hover:bg-arena hover:text-cochayuyo">
            {t('Ver clases y horarios')}
          </Link>
        </div>
      </section>

      {/* Instructores y opiniones */}
      <Seccion>
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <Titulo>{t('Quiénes te enseñan')}</Titulo>
            <ul className="mt-8 space-y-6">
              {INSTRUCTORES.map((i) => (
                <li key={i.nombre} className="flex gap-4">
                  <span className="ancho-max flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sol text-[1.25rem] font-black" aria-hidden="true">
                    {t(i.nombre).trim().slice(-1)}
                  </span>
                  <div>
                    <h3 className="font-display text-[1.125rem] font-extrabold">{t(i.nombre)}</h3>
                    <p className="text-[0.9375rem] text-roca">{t(i.rol)}, {i.anios} {t('años')}. {t(i.especialidad)}. {t(i.idiomas)}.</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <Titulo>{t('Lo que cuentan')}</Titulo>
              <span className="ancho-condensado text-[0.875rem] font-bold text-aviso">{t('Demostrativo')}</span>
            </div>
            <div className="mt-8 space-y-8">
              {TESTIMONIOS.map((tm) => (
                <figure key={tm.texto} className="m-0">
                  <blockquote className="font-display text-[1.25rem] font-extrabold leading-[1.4] text-tinta">“{t(tm.texto)}”</blockquote>
                  <figcaption className="mt-3 text-[0.875rem] text-roca">
                    {t(tm.autor)}, {t(tm.origen)}. {t(tm.servicio)}.
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </Seccion>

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
      <section className="bg-copihue text-espuma" aria-labelledby="titulo-cierre">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <h2 id="titulo-cierre" className="ancho-max text-[2.25rem] font-black leading-[0.95] tracking-[-0.03em] md:text-[3.5rem]">{t('¿Listo para el agua?')}</h2>
          <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-[1.0625rem] text-espuma/90">{t('Reserva tu tabla o tu clase en un par de minutos. Te respondemos con tu código de seguimiento.')}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link to="/tablas" className="inline-flex min-h-12 items-center justify-center rounded-full bg-espuma px-6 text-[0.9375rem] font-bold text-copihue-oscuro hover:bg-arena">{t('Elegir mi tabla')}</Link>
              <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-espuma px-6 text-[0.9375rem] font-bold text-espuma hover:bg-espuma hover:text-copihue-oscuro">
                <MessageCircle size={18} aria-hidden="true" /> {t('Escribir por WhatsApp')}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
