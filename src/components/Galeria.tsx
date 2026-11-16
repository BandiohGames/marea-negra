import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { Tabla, Unidad } from '../data';
import { useIdioma } from '../i18n/idioma';
import { SiluetaHorizontal } from './Silueta';
import { AnchoEstable } from './ui';
import { useNombreTabla } from '../lib/estatura';

export function Credito({ unidad, claro = false }: { unidad: Unidad; claro?: boolean }) {
  const { t } = useIdioma();
  const c = unidad.credito;
  if (!c) return null;
  const enlace = `underline underline-offset-2 ${claro ? 'hover:text-sol' : 'hover:text-tinta'}`;
  return (
    <p className={`text-[0.75rem] ${claro ? 'text-arena/75' : 'text-roca'}`}>
      {t('Foto')}:{' '}
      {c.fuente ? <a href={c.fuente} target="_blank" rel="noopener noreferrer" className={enlace}>{c.autor}</a> : c.autor},{' '}
      {c.licenciaUrl ? <a href={c.licenciaUrl} target="_blank" rel="noopener noreferrer" className={enlace}>{c.licencia}</a> : c.licencia}
      {c.recortada ? `, ${t('recortada')}` : ''}. {t('Foto de referencia de un diseño similar.')}
    </p>
  );
}

/** Visor a pantalla completa: flechas, teclado (← → Esc) y deslizar con el dedo. */
function Visor({ unidades, indice, onCambiar, onCerrar, titulo }: {
  unidades: Unidad[];
  indice: number;
  onCambiar: (i: number) => void;
  onCerrar: () => void;
  titulo: string;
}) {
  const { t } = useIdioma();
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const toque = useRef<number | null>(null);
  const u = unidades[indice];
  const ir = useCallback((d: number) => onCambiar((indice + d + unidades.length) % unidades.length), [indice, onCambiar, unidades.length]);

  useEffect(() => {
    const previoFoco = document.activeElement as HTMLElement | null;
    cerrarRef.current?.focus();
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previo;
      previoFoco?.focus();
    };
  }, []);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar();
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [ir, onCerrar]);

  const flecha = 'absolute top-1/2 z-10 inline-flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-arena/15 text-arena backdrop-blur transition-colors hover:bg-arena hover:text-tinta';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${titulo}: ${t(u.nombre)}`}
      className="fixed inset-0 z-50 flex flex-col bg-tinta/[0.97] text-arena"
      onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (toque.current === null) return;
        const dx = e.changedTouches[0].clientX - toque.current;
        if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
        toque.current = null;
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="min-w-0">
          <span className="block truncate font-display text-[1.125rem] font-extrabold">{titulo}</span>
          <span className="text-[0.875rem] text-arena/80">{t(u.nombre)}, {indice + 1} {t('de')} {unidades.length}</span>
        </p>
        <button ref={cerrarRef} type="button" onClick={onCerrar} aria-label={t('Cerrar')} className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-arena/15 hover:bg-arena hover:text-tinta">
          <X size={24} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2 md:px-20">
        {u.foto ? (
          <img key={u.foto} src={u.foto} alt={`${titulo}, ${t('diseño')} ${t(u.nombre)}`} className="aviso-entra max-h-full max-w-full rounded-lg object-contain" />
        ) : null}
        {unidades.length > 1 && (
          <>
            <button type="button" onClick={() => ir(-1)} aria-label={t('Foto anterior')} className={`${flecha} left-2 md:left-4`}><ChevronLeft size={28} aria-hidden="true" /></button>
            <button type="button" onClick={() => ir(1)} aria-label={t('Foto siguiente')} className={`${flecha} right-2 md:right-4`}><ChevronRight size={28} aria-hidden="true" /></button>
          </>
        )}
      </div>
      <div className="px-4 pb-4 text-center">
        <Credito unidad={u} claro />
      </div>
    </div>
  );
}

/**
 * Galería de la ficha: foto grande del diseño elegido y la lista de unidades del modelo.
 * Las unidades ocupadas en las fechas elegidas se pueden mirar, pero no elegir.
 */
export function Galeria({ tabla, unidadId, libres, onElegir }: {
  tabla: Tabla;
  unidadId: string;
  libres: string[];
  onElegir: (id: string) => void;
}) {
  const { t } = useIdioma();
  const nombreDe = useNombreTabla();
  const [visor, setVisor] = useState<number | null>(null);
  const conFoto = tabla.unidades.filter((u) => u.foto);
  const actual = tabla.unidades.find((u) => u.id === unidadId) ?? tabla.unidades[0];
  const indiceVisor = Math.max(0, conFoto.findIndex((u) => u.id === actual.id));

  return (
    <div>
      {actual.foto ? (
        <figure className="m-0">
          <button
            type="button"
            onClick={() => setVisor(indiceVisor)}
            className="group relative block w-full overflow-hidden rounded-2xl bg-espuma"
            aria-label={`${t('Ver en grande')}: ${t(actual.nombre)}`}
          >
            {/* Las fotos verticales dejaban franjas vacías a los lados: detrás va la misma foto,
                ampliada y desenfocada (la arena o el piso donde está la tabla), y encima la foto entera */}
            <img key={`${actual.foto}-fondo`} src={actual.foto} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl saturate-[0.85]" />
            <img
              key={actual.foto}
              src={actual.foto}
              alt={`${nombreDe(tabla)}, ${t('diseño')} ${t(actual.nombre)}`}
              width={actual.ancho}
              height={actual.alto}
              className="aviso-entra relative mx-auto h-[22rem] w-full object-contain drop-shadow-[0_10px_18px_rgba(15,42,48,0.3)] md:h-[30rem]"
            />
            <span className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-tinta/85 px-4 text-[0.875rem] font-bold text-arena transition-colors group-hover:bg-tinta">
              <Expand size={16} aria-hidden="true" /> {t('Ver en grande')}
            </span>
          </button>
          <figcaption className="mt-2"><Credito unidad={actual} /></figcaption>
        </figure>
      ) : (
        <div className="rounded-2xl bg-espuma px-4 py-8 md:px-6">
          <SiluetaHorizontal tabla={tabla} />
          <p className="mt-4 text-center text-[0.875rem] font-semibold text-roca">{t('Foto real pendiente: este modelo todavía no tiene fotos de sus unidades.')}</p>
        </div>
      )}

      <fieldset className="mt-6 min-w-0">
        <legend className="font-display text-[1.125rem] font-extrabold">
          {t('Elige tu diseño')} <span className="text-[0.9375rem] font-normal text-roca">({tabla.unidades.length} {tabla.unidades.length === 1 ? t('unidad') : t('unidades')})</span>
        </legend>
        <div data-pista="galeria" className="pista-desliza -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {tabla.unidades.map((u) => {
            const libre = libres.includes(u.id);
            const elegida = u.id === actual.id;
            return (
              <label
                key={u.id}
                className={`relative flex w-36 shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-espuma transition-colors sm:w-auto has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${elegida ? 'border-tinta' : 'border-transparent hover:border-linea'} ${!libre ? 'opacity-70' : ''}`}
              >
                <input type="radio" name="unidad" value={u.id} checked={elegida} onChange={() => onElegir(u.id)} className="sr-only" />
                {u.fotoChica ? (
                  <img src={u.fotoChica} alt="" loading="lazy" decoding="async" className={`h-32 w-full object-cover ${!libre ? 'grayscale' : ''}`} />
                ) : (
                  <span className="flex h-32 items-center px-2"><SiluetaHorizontal tabla={tabla} /></span>
                )}
                <span className="px-3 pb-3 pt-1">
                  <span className="block text-[0.875rem] font-bold leading-tight">{t(u.nombre)}</span>
                  <span className={`ancho-condensado text-[0.8125rem] font-bold ${libre ? 'text-ok' : 'text-peligro'}`}>
                    <AnchoEstable variantes={[t('Libre en tus fechas'), t('Ocupada en tus fechas')]}>
                      {libre ? t('Libre en tus fechas') : t('Ocupada en tus fechas')}
                    </AnchoEstable>
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {visor !== null && conFoto.length > 0 && (
        <Visor
          unidades={conFoto}
          indice={visor}
          titulo={nombreDe(tabla)}
          onCambiar={(i) => { setVisor(i); }}
          onCerrar={() => setVisor(null)}
        />
      )}
    </div>
  );
}
