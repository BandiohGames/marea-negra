import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CONDICIONES, FAQ, INSTRUCTORES, PROGRAMAS, TABLAS, TESTIMONIOS } from '../data';
import { btnPrimario, btnSecundario, Etiqueta, Seccion, TarjetaTabla, Titulo, campo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { DivisorOla, OlaFondo } from '../components/Olas';

function BuscadorRapido() {
  const navigate = useNavigate();
  const { t } = useIdioma();
  const [que, setQue] = useState<'tabla' | 'clase'>('tabla');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');

  function buscar(e: FormEvent) {
    e.preventDefault();
    if (que === 'clase') {
      navigate('/escuela');
    } else {
      navigate(`/tablas?nivel=${encodeURIComponent(nivel)}`);
    }
  }

  return (
    <form onSubmit={buscar} className="grid gap-4 border border-tinta bg-espuma p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end" aria-label={t('Buscador rápido')}>
      <fieldset>
        <legend className="text-[0.875rem] font-semibold text-roca">{t('¿Qué buscas hoy?')}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(['tabla', 'clase'] as const).map((op) => (
            <label key={op} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${que === op ? 'border-tinta bg-tinta text-arena' : 'border-linea text-tinta hover:bg-arena-profunda'}`}>
              <input type="radio" name="que" value={op} checked={que === op} onChange={() => setQue(op)} className="sr-only" />
              {op === 'tabla' ? t('Arrendar tabla') : t('Tomar una clase')}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="nivel" className="text-[0.875rem] font-semibold text-roca">{t('Tu nivel')}</label>
        <select id="nivel" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)} disabled={que === 'clase'}>
          <option value="Principiante">{t('Principiante')}</option>
          <option value="Intermedio">{t('Intermedio')}</option>
          <option value="Avanzado">{t('Avanzado')}</option>
        </select>
      </div>
      <button type="submit" className={btnPrimario}>{t('Ver opciones')}</button>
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
  const destacadas = TABLAS.filter((tb) => ['softboard-8-0', 'mid-7-2', 'fish-5-10', 'longboard-9-2'].includes(tb.slug));

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden border-b border-linea">
        <OlaFondo />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <Etiqueta>{t('Temporada 2026 · La Puntilla, Pichilemu')}</Etiqueta>
            <h1 className="mt-5 font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.03em] text-tinta md:text-[3.75rem]">
              {t('Tablas con alma para olas de agua fría.')}
            </h1>
            <p className="mt-6 max-w-xl text-[1.125rem] leading-[1.65] text-roca">
              {t('Arrienda tu quiver o aprende a leer el mar en Pichilemu. Tablas revisadas, trajes sellados y clases con instructores que explican cada paso.')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/tablas" className={btnPrimario}>{t('Explorar quiver en arriendo')}</Link>
              <Link to="/escuela" className={btnSecundario}>{t('Ver programas de escuela')}</Link>
            </div>
          </div>

          <figure className="relative m-0 aspect-[4/5] overflow-hidden bg-cochayuyo md:aspect-[5/4] lg:aspect-[4/5]">
            <img
              src="/fotos/tabla-playa.jpg"
              alt={t('Tabla de surf sobre la playa')}
              className="h-full w-full object-cover object-[80%_95%]"
              width={1400}
              height={2100}
              fetchPriority="high"
            />
            <figcaption className="absolute bottom-0 left-0 right-0 bg-tinta/70 px-5 py-3 text-[0.875rem] text-arena">
              {t('Agua')} {CONDICIONES.agua} · {t('traje')} {CONDICIONES.traje}
            </figcaption>
          </figure>
        </div>
      </section>

      <Seccion>
        <BuscadorRapido />
      </Seccion>

      {/* Quiver destacado */}
      <Seccion className="pt-0">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Etiqueta>{t('Quiver destacado')}</Etiqueta>
            <Titulo className="mt-3">{t('Tablas para cada tipo de ola')}</Titulo>
          </div>
          <Link to="/tablas" className="inline-flex items-center gap-2 font-semibold text-tinta underline-offset-4 hover:underline">
            {t('Ver todo el quiver')} <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destacadas.map((tb) => <TarjetaTabla key={tb.slug} tabla={tb} />)}
        </div>
      </Seccion>

      {/* Cómo funciona */}
      <Seccion className="border-t border-linea">
        <Etiqueta>{t('Cómo funciona el arriendo')}</Etiqueta>
        <Titulo className="mt-3">{t('Tres pasos, sin llamadas')}</Titulo>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {PASOS.map((p) => (
            <li key={p.t} className="border-t border-tinta pt-5">
              <h3 className="text-[1.25rem] font-bold leading-[1.3]">{t(p.t)}</h3>
              <p className="mt-2 text-roca">{t(p.d)}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {/* Escuela */}
      <div className="bg-arena">
        <DivisorOla color="#1F4A3D" />
      </div>
      <section className="bg-cochayuyo text-arena">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="text-[0.875rem] font-semibold text-arena-profunda">{t('Escuela de surf')}</p>
          <h2 className="mt-3 font-display text-[1.75rem] font-bold leading-[1.15] md:text-[2.25rem]">{t('Aprende con quien conoce la costa')}</h2>
          <p className="mt-4 max-w-2xl text-arena-profunda">{t('Todos los programas incluyen traje y tabla. Tú solo llegas con ganas de remar.')}</p>
          <ul className="mt-10 grid gap-px bg-arena/20 md:grid-cols-2 lg:grid-cols-4">
            {PROGRAMAS.map((p) => (
              <li key={p.slug} className="flex flex-col bg-cochayuyo p-6">
                <p className="text-[0.875rem] font-semibold text-sol">{t(p.nivel)}</p>
                <h3 className="mt-2 text-[1.125rem] font-bold">{t(p.nombre)}</h3>
                <p className="mt-2 text-[0.9375rem] text-arena-profunda">{p.duracionMin} min · {t(p.modalidad)}</p>
              </li>
            ))}
          </ul>
          <Link to="/escuela" className="mt-10 inline-flex min-h-12 items-center border border-arena px-6 font-semibold hover:bg-arena hover:text-cochayuyo">
            {t('Ver clases y horarios')}
          </Link>
        </div>
      </section>

      {/* Instructores */}
      <Seccion>
        <Etiqueta>{t('Instructores')}</Etiqueta>
        <Titulo className="mt-3">{t('Quiénes te enseñan')}</Titulo>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {INSTRUCTORES.map((i) => (
            <article key={i.nombre} className="flex gap-5 border border-linea bg-espuma p-6">
              <div className="h-20 w-20 shrink-0 bg-arena-profunda" aria-hidden="true" />
              <div>
                <h3 className="text-[1.125rem] font-bold">{t(i.nombre)}</h3>
                <p className="text-[0.875rem] text-roca">{t(i.rol)} · {i.anios} {t('años')}</p>
                <p className="mt-2 text-[0.9375rem] text-roca">{t(i.especialidad)} · {t(i.idiomas)}</p>
              </div>
            </article>
          ))}
        </div>
      </Seccion>

      {/* Testimonios */}
      <Seccion className="border-t border-linea">
        <div className="flex items-baseline justify-between gap-4">
          <Titulo>{t('Lo que cuentan')}</Titulo>
          <span className="text-[0.8125rem] font-semibold text-aviso">{t('Demostrativo')}</span>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {TESTIMONIOS.map((tm) => (
            <figure key={tm.texto} className="border-l-2 border-tinta pl-6">
              <blockquote className="text-[1.125rem] leading-[1.65] text-tinta">“{t(tm.texto)}”</blockquote>
              <figcaption className="mt-4 text-[0.875rem] text-roca">
                {t(tm.autor)} · {tm.origen} · {tm.servicio}
              </figcaption>
            </figure>
          ))}
        </div>
      </Seccion>

      {/* Preguntas */}
      <Seccion className="border-t border-linea">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Etiqueta>{t('Preguntas frecuentes')}</Etiqueta>
            <Titulo className="mt-3">{t('Lo que más nos preguntan')}</Titulo>
            <Link to="/preguntas-frecuentes" className="mt-6 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
              {t('Todas las preguntas')} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-linea border-y border-linea">
            {FAQ.slice(0, 3).map((f) => (
              <details key={f.p} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold">
                  {t(f.p)}
                  <span aria-hidden="true" className="text-cochayuyo group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-roca">{t(f.r)}</p>
              </details>
            ))}
          </div>
        </div>
      </Seccion>

      {/* Conversión final */}
      <section className="border-t border-linea bg-arena-profunda">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 md:flex-row md:items-center md:justify-between md:py-20">
          <div>
            <Titulo>{t('¿Listo para el agua?')}</Titulo>
            <p className="mt-3 max-w-xl text-roca">{t('Reserva tu tabla o tu clase en un par de minutos. Te respondemos con tu código de seguimiento.')}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/reservar" className={btnPrimario}>{t('Reservar ahora')}</Link>
            <Link to="/contacto" className={btnSecundario}>{t('Hacer una consulta')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
