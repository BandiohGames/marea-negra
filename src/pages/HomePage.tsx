import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CONDICIONES, FAQ, INSTRUCTORES, PROGRAMAS, TABLAS, TESTIMONIOS } from '../data';
import { btnPrimario, btnSecundario, Etiqueta, Seccion, SiluetaTabla, TarjetaTabla, Titulo, campo } from '../components/ui';

function BuscadorRapido() {
  const navigate = useNavigate();
  const [que, setQue] = useState<'tabla' | 'clase'>('tabla');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');

  function buscar(e: React.FormEvent) {
    e.preventDefault();
    if (que === 'clase') {
      navigate('/escuela');
    } else {
      navigate(`/tablas?nivel=${encodeURIComponent(nivel)}`);
    }
  }

  return (
    <form onSubmit={buscar} className="grid gap-4 border border-basalto bg-espuma p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end" aria-label="Buscador rápido">
      <fieldset>
        <legend className="font-mono text-[0.8125rem] uppercase text-roca">¿Qué buscas hoy?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(['tabla', 'clase'] as const).map((op) => (
            <label key={op} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${que === op ? 'border-basalto bg-basalto text-arena' : 'border-linea text-basalto hover:bg-piedra'}`}>
              <input type="radio" name="que" value={op} checked={que === op} onChange={() => setQue(op)} className="sr-only" />
              {op === 'tabla' ? 'Arrendar tabla' : 'Tomar una clase'}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="nivel" className="font-mono text-[0.8125rem] uppercase text-roca">Tu nivel</label>
        <select id="nivel" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)} disabled={que === 'clase'}>
          <option>Principiante</option>
          <option>Intermedio</option>
          <option>Avanzado</option>
        </select>
      </div>
      <button type="submit" className={btnPrimario}>Ver opciones</button>
    </form>
  );
}

const PASOS = [
  { n: '01', t: 'Elige tu tabla y tus fechas', d: 'Mira la ficha técnica, el volumen en litros y el precio por día en CLP.' },
  { n: '02', t: 'Agrega el traje si lo necesitas', d: 'Traje de neopreno 4/3 mm y botines, con talla que indicas al reservar.' },
  { n: '03', t: 'Retira en la arena', d: 'Te confirmamos la solicitud, pagas en el local y sales al agua.' },
];

export default function HomePage() {
  const destacadas = TABLAS.filter((t) => ['softboard-8-0', 'mid-7-2', 'fish-5-10', 'longboard-9-2'].includes(t.slug));

  return (
    <>
      {/* Portada */}
      <section className="border-b border-linea">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <Etiqueta>Temporada 2026 · La Puntilla, Pichilemu</Etiqueta>
            <h1 className="mt-5 font-display text-[2.375rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-basalto md:text-[3.5rem]">
              Tablas con alma para olas de agua fría.
            </h1>
            <p className="mt-6 max-w-xl text-[1.125rem] leading-[1.65] text-roca">
              Arrienda tu quiver o aprende a leer el mar en Pichilemu. Tablas revisadas, trajes sellados y clases con instructores que explican cada paso.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/tablas" className={btnPrimario}>Explorar quiver en arriendo</Link>
              <Link to="/escuela" className={btnSecundario}>Ver programas de escuela</Link>
            </div>
          </div>

          <div className="relative flex aspect-[4/5] items-end bg-kelp p-6 md:aspect-[5/4] lg:aspect-[4/5]">
            <div className="absolute inset-x-6 top-6 flex items-start justify-between font-mono text-[0.75rem] uppercase text-arena">
              <span>Foto de ejemplo</span>
              <span>Reemplazar por fotografía propia</span>
            </div>
            <div className="w-full bg-piedra/10 p-6">
              <SiluetaTabla className="w-full text-piedra" />
            </div>
            <p className="absolute bottom-6 left-6 right-6 font-mono text-[0.8125rem] text-arena">
              Agua {CONDICIONES.agua} · traje {CONDICIONES.traje}
            </p>
          </div>
        </div>
      </section>

      <Seccion>
        <BuscadorRapido />
      </Seccion>

      {/* Quiver destacado */}
      <Seccion className="pt-0">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Etiqueta>Quiver destacado</Etiqueta>
            <Titulo className="mt-3">Tablas para cada tipo de ola</Titulo>
          </div>
          <Link to="/tablas" className="inline-flex items-center gap-2 font-semibold text-basalto underline-offset-4 hover:underline">
            Ver todo el quiver <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destacadas.map((t) => <TarjetaTabla key={t.slug} tabla={t} />)}
        </div>
      </Seccion>

      {/* Cómo funciona */}
      <Seccion className="border-t border-linea">
        <Etiqueta>Cómo funciona el arriendo</Etiqueta>
        <Titulo className="mt-3">Tres pasos, sin llamadas</Titulo>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {PASOS.map((p) => (
            <li key={p.n} className="border-t border-basalto pt-5">
              <p className="font-mono text-[0.8125rem] text-kelp">{p.n}</p>
              <h3 className="mt-2 text-[1.25rem] font-bold leading-[1.3]">{p.t}</h3>
              <p className="mt-2 text-roca">{p.d}</p>
            </li>
          ))}
        </ol>
      </Seccion>

      {/* Escuela */}
      <section className="bg-kelp text-arena">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <p className="font-mono text-[0.8125rem] uppercase tracking-[0.04em] text-piedra">Escuela de surf</p>
          <h2 className="mt-3 font-display text-[1.5rem] font-bold leading-[1.18] md:text-[2rem]">Aprende con quien conoce la costa</h2>
          <p className="mt-4 max-w-2xl text-piedra">Todos los programas incluyen traje y tabla. Tú solo llegas con ganas de remar.</p>
          <ul className="mt-10 grid gap-px bg-arena/20 md:grid-cols-2 lg:grid-cols-4">
            {PROGRAMAS.map((p) => (
              <li key={p.slug} className="flex flex-col bg-kelp p-6">
                <p className="font-mono text-[0.75rem] uppercase text-piedra">{p.nivel}</p>
                <h3 className="mt-2 text-[1.125rem] font-bold">{p.nombre}</h3>
                <p className="mt-2 text-[0.9375rem] text-piedra">{p.duracionMin} min · {p.modalidad}</p>
              </li>
            ))}
          </ul>
          <Link to="/escuela" className="mt-10 inline-flex min-h-12 items-center border border-arena px-6 font-semibold uppercase tracking-[0.06em] hover:bg-arena hover:text-kelp">
            Ver clases y horarios
          </Link>
        </div>
      </section>

      {/* Instructores */}
      <Seccion>
        <Etiqueta>Instructores</Etiqueta>
        <Titulo className="mt-3">Quiénes te enseñan</Titulo>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {INSTRUCTORES.map((i) => (
            <article key={i.nombre} className="flex gap-5 border border-linea bg-espuma p-6">
              <div className="h-20 w-20 shrink-0 bg-piedra" aria-hidden="true" />
              <div>
                <h3 className="text-[1.125rem] font-bold">{i.nombre}</h3>
                <p className="font-mono text-[0.8125rem] uppercase text-roca">{i.rol} · {i.anios} años</p>
                <p className="mt-2 text-[0.9375rem] text-roca">{i.especialidad} · {i.idiomas}</p>
              </div>
            </article>
          ))}
        </div>
      </Seccion>

      {/* Testimonios */}
      <Seccion className="border-t border-linea">
        <div className="flex items-baseline justify-between gap-4">
          <Titulo>Lo que cuentan</Titulo>
          <span className="font-mono text-[0.75rem] uppercase text-aviso">Demostrativo</span>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {TESTIMONIOS.map((t) => (
            <figure key={t.texto} className="border-l-2 border-basalto pl-6">
              <blockquote className="text-[1.125rem] leading-[1.65] text-basalto">“{t.texto}”</blockquote>
              <figcaption className="mt-4 font-mono text-[0.8125rem] text-roca">
                {t.autor} · {t.origen} · {t.servicio}
              </figcaption>
            </figure>
          ))}
        </div>
      </Seccion>

      {/* Preguntas */}
      <Seccion className="border-t border-linea">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Etiqueta>Preguntas frecuentes</Etiqueta>
            <Titulo className="mt-3">Lo que más nos preguntan</Titulo>
            <Link to="/preguntas-frecuentes" className="mt-6 inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">
              Todas las preguntas <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="divide-y divide-linea border-y border-linea">
            {FAQ.slice(0, 3).map((f) => (
              <details key={f.p} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold">
                  {f.p}
                  <span aria-hidden="true" className="font-mono text-kelp group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-roca">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </Seccion>

      {/* Conversión final */}
      <section className="border-t border-linea bg-piedra">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 md:flex-row md:items-center md:justify-between md:py-20">
          <div>
            <Titulo>¿Listo para el agua?</Titulo>
            <p className="mt-3 max-w-xl text-roca">Reserva tu tabla o tu clase en un par de minutos. Te respondemos con tu código de seguimiento.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/reservar" className={btnPrimario}>Reservar ahora</Link>
            <Link to="/contacto" className={btnSecundario}>Hacer una consulta</Link>
          </div>
        </div>
      </section>
    </>
  );
}
