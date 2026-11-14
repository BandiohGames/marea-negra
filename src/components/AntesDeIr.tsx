import { Check } from 'lucide-react';
import { CONDICIONES, NEGOCIO } from '../data';
import { useIdioma } from '../i18n/idioma';

// Lo que un turista necesita antes de llegar: dónde está cada cosa en la playa, qué incluye
// el arriendo y qué traer. Reemplaza a los testimonios, que en una demo serían inventados.

// Posición de cada marcador sobre la foto, en % del ancho y del alto (foto ya recortada).
const PUNTOS = [
  { n: 1, x: 50, y: 63, titulo: 'El local', texto: 'Retiras y devuelves la tabla aquí.' },
  { n: 2, x: 30, y: 43, titulo: 'Zona de clases', texto: 'Espuma suave y fondo de arena: ideal para aprender.' },
  { n: 3, x: 61, y: 33, titulo: 'La rompiente', texto: 'Donde rompe la ola con pared. Para intermedios y avanzados.' },
  { n: 4, x: 45, y: 36, titulo: 'Corriente de retorno', texto: 'Agua sin olas que corre mar adentro. No entres por ahí.' },
  { n: 5, x: 14, y: 37, titulo: 'Salvavidas', texto: 'Puesto de salvavidas de 08:00 a 18:00.' },
];

const INCLUYE = ['Leash revisado', 'Quillas puestas', 'Parafina', 'Lugar seguro para dejar tus cosas'];
const TRAER = ['Protector solar resistente al agua', 'Agua para tomar', 'Toalla', 'Documento de identidad (queda como garantía)'];

/**
 * Foto real de una playa de Brasil con los puntos numerados encima. Los marcadores van en HTML
 * (la foto no se modifica) y en %, así quedan en su sitio en cualquier ancho.
 * Foto: "Praia da Ferrugem -Garopaba-SC" de António João, CC BY-SA 3.0 (Wikimedia Commons).
 */
function FotoPlaya() {
  const { t } = useIdioma();
  return (
    <figure className="m-0">
      <div className="relative overflow-hidden rounded-2xl bg-arena">
        <img
          src="/fotos/playa-ferrugem.jpg"
          width={1632}
          height={857}
          loading="lazy"
          decoding="async"
          alt={t('Playa con arena a la izquierda, olas rompiendo y un cerro verde al fondo; en primer plano, una casa de madera')}
          className="block h-auto w-full"
        />
        {PUNTOS.map((p) => (
          <span
            key={p.n}
            className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-espuma bg-tinta text-[0.9375rem] font-black text-sol shadow-[0_2px_8px_rgba(15,42,48,0.45)]"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-hidden="true"
          >
            {p.n}
          </span>
        ))}
      </div>
      <figcaption className="mt-2 text-[0.8125rem] text-roca">
        {t('Playa de referencia: Praia da Ferrugem, Garopaba (SC). Foto de António João,')}{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Praia_da_Ferrugem_-Garopaba-SC_-_panoramio.jpg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">CC BY-SA 3.0</a>.
      </figcaption>
    </figure>
  );
}

export function AntesDeIr() {
  const { t } = useIdioma();
  return (
    <section className="border-t border-linea" aria-labelledby="titulo-antes">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
        <h2 id="titulo-antes" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">{t('Antes de ir')}</h2>
        <p className="mt-3 max-w-2xl text-roca">{t('La playa en un vistazo: dónde retirar la tabla, dónde aprender y por dónde no entrar.')}</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div data-revelar><FotoPlaya /></div>
          <ol data-revelar style={{ '--i': 1 } as React.CSSProperties} className="space-y-4">
            {PUNTOS.map((p) => (
              <li key={p.n} className="grid grid-cols-[auto_1fr] gap-x-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tinta text-[0.875rem] font-black text-sol" aria-hidden="true">{p.n}</span>
                <div>
                  <p className="font-bold leading-tight">{t(p.titulo)}</p>
                  <p className="text-[0.9375rem] text-roca">{t(p.texto)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3" data-revelar-grupo>
          <div data-revelar className="rounded-2xl bg-espuma p-5">
            <h3 className="font-display text-[1.125rem] font-extrabold">{t('Qué incluye el arriendo')}</h3>
            <ul className="mt-3 space-y-2">
              {INCLUYE.map((x) => (
                <li key={x} className="flex gap-2 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t(x)}</li>
              ))}
            </ul>
          </div>
          <div data-revelar className="rounded-2xl bg-espuma p-5">
            <h3 className="font-display text-[1.125rem] font-extrabold">{t('Qué traer')}</h3>
            <ul className="mt-3 space-y-2">
              {TRAER.map((x) => (
                <li key={x} className="flex gap-2 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t(x)}</li>
              ))}
            </ul>
          </div>
          <div data-revelar className="rounded-2xl bg-espuma p-5">
            <h3 className="font-display text-[1.125rem] font-extrabold">{t('Dónde y cuándo')}</h3>
            <p className="mt-3 text-[0.9375rem]">{t(NEGOCIO.direccion)}</p>
            <p className="mt-2 text-[0.9375rem]"><span className="font-semibold">{t('Abierto')}:</span> {CONDICIONES.horario}</p>
            <p className="mt-2 text-[0.875rem] text-roca">{t('Llega 15 minutos antes de tu clase para elegir la talla de la lycra.')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
