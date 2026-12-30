import { Check, MapPin } from 'lucide-react';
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

const COLUMNA = 'font-display text-[1.125rem] font-extrabold';

const INCLUYE = ['Leash revisado', 'Quillas puestas', 'Parafina', 'Lugar seguro para dejar tus cosas'];
const TRAER = ['Protector solar resistente al agua', 'Agua para tomar', 'Toalla', 'Documento de identidad (queda como garantía)'];

/**
 * Foto real de una playa de Brasil con los puntos numerados encima. Los marcadores van en HTML
 * (la foto no se modifica) y en %, así quedan en su sitio en cualquier ancho.
 * Foto: "Praia da Ferrugem -Garopaba-SC" de António João, CC BY-SA 3.0 (Wikimedia Commons).
 */
export function FotoPlaya({ leyenda, soloLocal = false }: { leyenda?: React.ReactNode; /** Solo el marcador del local, con un pin en vez de número (no hay lista que lo explique) */ soloLocal?: boolean }) {
  const { t } = useIdioma();
  return (
    <figure className="m-0">
      {/* z-[36]: por encima de la capa de luz del tema (CapaLuz, z-35) y por debajo del menú (z-40):
          la foto se ve tal cual en todos los temas */}
      <div className="relative z-[36] overflow-hidden rounded-md bg-arena">
        <img
          src="/fotos/playa-ferrugem.jpg"
          srcSet="/fotos/playa-ferrugem-820.webp 820w, /fotos/playa-ferrugem.jpg 1632w"
          sizes="(max-width: 1023px) 100vw, 60vw"
          width={1632}
          height={857}
          loading="lazy"
          decoding="async"
          alt={t('Playa con arena a la izquierda, olas rompiendo y un cerro verde al fondo; en primer plano, una casa de madera')}
          className="block h-auto w-full"
        />
        {PUNTOS.filter((p) => !soloLocal || p.n === 1).map((p) => (
          <span
            key={p.n}
            className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center marcador-playa rounded-full border-2 text-[0.9375rem] font-black"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            aria-hidden="true"
          >
            {soloLocal ? <MapPin size={18} strokeWidth={2.4} /> : p.n}
          </span>
        ))}
        {/* En pantallas grandes, el título va dentro de la foto, como la leyenda de un mapa
            (abajo a la izquierda, sobre las palmeras: ahí no hay marcadores) */}
        {leyenda && <div className="hidden lg:absolute lg:bottom-4 lg:left-4 lg:block lg:max-w-[16rem] lg:rounded-md lg:bg-espuma/95 lg:p-4 lg:shadow-[0_6px_20px_rgba(15,42,48,0.25)]">{leyenda}</div>}
      </div>
      <figcaption className="mt-2 text-[0.8125rem] text-roca">
        {soloLocal ? t('Praia da Ferrugem, Garopaba (SC). La ubicación es ilustrativa. Foto de António João,') : t('Praia da Ferrugem, Garopaba (SC). Los puntos son ilustrativos. Foto de António João,')}{' '}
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
        {/* Celular y tablet: el título arriba, como siempre */}
        <div className="lg:[&>*]:sr-only">
          <h2 id="titulo-antes" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">{t('Antes de ir')}</h2>
          <p className="mt-3 max-w-2xl text-roca">{t('La playa en un vistazo: dónde retirar la tabla, dónde aprender y por dónde no entrar.')}</p>
        </div>

        <div className="mt-8 grid gap-8 lg:mt-0 lg:grid-cols-[1.35fr_1fr] lg:items-start">
          <div>
            <FotoPlaya
              leyenda={
                <>
                  <p className="font-display text-[1.75rem] font-extrabold leading-none tracking-[-0.025em]" aria-hidden="true">{t('Antes de ir')}</p>
                  <p className="mt-2 text-[0.875rem] leading-snug text-roca">{t('La playa en un vistazo: dónde retirar la tabla, dónde aprender y por dónde no entrar.')}</p>
                </>
              }
            />
          </div>
          <ol className="space-y-4">
            {PUNTOS.map((p) => (
              <li key={p.n} className="grid grid-cols-[auto_1fr] gap-x-3">
                <span className="flex h-8 w-8 items-center justify-center marcador-playa rounded-full text-[0.875rem] font-black" aria-hidden="true">{p.n}</span>
                <div>
                  <p className="font-bold leading-tight">{t(p.titulo)}</p>
                  <p className="text-[0.9375rem] text-roca">{t(p.texto)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 grid border-t-2 border-tinta md:grid-cols-3">
          <div className="py-6 md:pr-8">
            <h3 className={COLUMNA}>{t('Qué incluye el arriendo')}</h3>
            <ul className="mt-3 space-y-2">
              {INCLUYE.map((x) => (
                <li key={x} className="flex gap-2 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t(x)}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-linea py-6 md:border-l md:border-t-0 md:px-8">
            <h3 className={COLUMNA}>{t('Qué traer')}</h3>
            <ul className="mt-3 space-y-2">
              {TRAER.map((x) => (
                <li key={x} className="flex gap-2 text-[0.9375rem]"><Check size={18} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t(x)}</li>
              ))}
            </ul>
          </div>
          <div className="border-t border-linea py-6 md:border-l md:border-t-0 md:pl-8">
            <h3 className={COLUMNA}>{t('Dónde y cuándo')}</h3>
            <p className="mt-3 text-[0.9375rem]">{t(NEGOCIO.direccion)}</p>
            <p className="mt-2 text-[0.9375rem]"><span className="font-semibold">{t('Abierto')}:</span> {CONDICIONES.horario}</p>
            <p className="mt-2 text-[0.875rem] text-roca">{t('Llega 15 minutos antes de tu clase para elegir la talla de la lycra.')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
