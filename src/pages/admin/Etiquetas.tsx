import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import QRCode from 'qrcode';
import { CATEGORIAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import type { UnidadPanel } from '../../lib/simulacion';

// Hoja de etiquetas para pegar en cada tabla física: QR con su código de inventario, el código
// grande (para escribirlo a mano si el QR no se lee), el modelo y el diseño. Se imprime en A4.
export default function Etiquetas({ unidades }: { unidades: UnidadPanel[] }) {
  const { t } = useIdioma();
  const [qr, setQr] = useState<Record<string, string>>({});
  const [categoria, setCategoria] = useState('');

  useEffect(() => {
    let vivo = true;
    Promise.all(
      unidades.map(async (u) => [u.codigo, await QRCode.toString(u.codigo, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0F2A30', light: '#FFFFFF' } })] as const),
    ).then((pares) => vivo && setQr(Object.fromEntries(pares)));
    return () => {
      vivo = false;
    };
  }, [unidades]);

  const lista = unidades.filter((u) => !categoria || u.tabla.categoria === categoria);

  return (
    <div className="space-y-5">
      <div className="no-imprimir flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[1.25rem] font-extrabold">{t('Etiquetas QR de las tablas')}</h2>
          <p className="text-[0.9375rem] text-roca">{t('Imprímelas, plastifícalas y pégalas cerca de la cola de cada tabla. En el mostrador se escanean para arrendar o recibir.')}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label={t('Tipo de tabla')} className="min-h-11 flex-1 rounded-md md:flex-none border border-linea bg-espuma pl-3 pr-9 text-[0.875rem] font-semibold">
            <option value="">{t('Todas las tablas')}</option>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{t(c.id)}</option>)}
          </select>
          <button type="button" onClick={() => window.print()} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md md:flex-none bg-tinta px-5 text-[0.9375rem] font-bold text-arena hover:bg-tinta/85">
            <Printer size={18} aria-hidden="true" /> {t('Imprimir {n} etiquetas').replace('{n}', String(lista.length))}
          </button>
        </div>
      </div>

      <div className="hoja-etiquetas grid gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))] md:grid-cols-[repeat(3,minmax(0,1fr))] lg:grid-cols-[repeat(4,minmax(0,1fr))]">
        {lista.map((u) => (
          <article key={u.clave} className="etiqueta flex min-w-0 items-center gap-3 rounded-md border-2 border-dashed border-tinta/30 bg-white p-3">
            <div className="h-24 w-24 shrink-0 [&>svg]:h-full [&>svg]:w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr[u.codigo] ?? '' }} />
            <div className="min-w-0">
              <p className="whitespace-nowrap font-mono text-[1.0625rem] font-black md:text-[1rem] text-tinta">{u.codigo}</p>
              <p className="text-[0.8125rem] font-bold leading-snug text-tinta">{u.tabla.nombre}</p>
              <p className="truncate text-[0.75rem] text-roca">{t(u.unidadNombre)}</p>
              <p className="mt-1 text-[0.75rem] font-semibold text-roca">Quila Surf Club</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
