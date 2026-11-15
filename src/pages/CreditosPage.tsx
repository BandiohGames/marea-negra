import { Link } from 'react-router-dom';
import { TABLAS } from '../data';
import { Credito } from '../components/Galeria';
import { Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { useNombreTabla } from '../lib/estatura';
import { FONDOS, type NombreFondo } from '../components/Fondos';

// Créditos de todas las fotos de tablas: autor, licencia y fuente de cada una.
export default function CreditosPage() {
  const { t } = useIdioma();
  const nombreDe = useNombreTabla();
  const conFotos = TABLAS.filter((tb) => tb.unidades.some((u) => u.foto));
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Créditos de fotos' }]} />
      <Titulo as="h1" className="mt-6">{t('Créditos de fotos')}</Titulo>
      <p className="mt-3 max-w-2xl text-roca">
        {t('Las fotos de las tablas son de referencia y tienen licencia libre. Cada una muestra un diseño similar al de la unidad que se arrienda.')}
      </p>
      <div className="mt-10 space-y-10">
        {conFotos.map((tb) => (
          <section key={tb.slug} aria-labelledby={`cr-${tb.slug}`}>
            <h2 id={`cr-${tb.slug}`} className="font-display text-[1.25rem] font-extrabold">
              <Link to={`/tablas/${tb.slug}`} className="inline-flex min-h-11 items-center hover:underline">{nombreDe(tb)}</Link>
            </h2>
            <ul className="mt-3 grid gap-4 sm:grid-cols-2">
              {tb.unidades.filter((u) => u.foto).map((u) => (
                <li key={u.id} className="flex gap-3 rounded-xl bg-espuma p-3">
                  <img src={u.fotoChica} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-lg bg-arena object-contain" />
                  <div>
                    <p className="font-bold">{t(u.nombre)}</p>
                    <Credito unidad={u} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section aria-labelledby="cr-fondos">
          <h2 id="cr-fondos" className="font-display text-[1.25rem] font-extrabold">{t('Fotos de playa y surf')}</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {(Object.keys(FONDOS) as NombreFondo[]).map((n) => {
              const f = FONDOS[n];
              return (
                <li key={n} className="flex gap-3 rounded-xl bg-espuma p-3">
                  <img src={`/fotos/fondos/${n}-640.webp`} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
                  <p className="text-[0.875rem] text-roca">
                    {f.lugar}. {f.autor},{' '}
                    <a href={f.pagina} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Wikimedia Commons</a>,{' '}
                    <a href={f.licenciaUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{f.licencia}</a>.
                    {f.cambios ? ` ${t('Cambios')}: ${t(f.cambios)}.` : ` ${t('Recortada.')}`}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="cr-portada">
          <h2 id="cr-portada" className="font-display text-[1.25rem] font-extrabold">{t('Fondos de la portada')}</h2>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/fondos/portada-1280.webp" alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
            <p className="text-[0.875rem] text-roca">
              Seychelles. Yannick Bakker,{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Heavenly_Seychelles_(Unsplash).jpg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Wikimedia Commons</a>, CC0.{' '}
              {t('Se usa como foto fija y, separada en cielo, nubes, mar, espuma y arena, en la versión por capas.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/fondos/mar-poster.webp" alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
            <p className="text-[0.875rem] text-roca">
              {t('«Slow motion video of waves in a beach»,')}{' '}
              <a href="https://www.pexels.com/video/slow-motion-video-of-waves-in-a-beach-8402540/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Pexels</a>,{' '}
              {t('licencia de Pexels (uso libre). Recortado a un bucle de 12 s y comprimido.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/recortes/palma-mini.webp" alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg bg-[#002b5a] object-cover" />
            <p className="text-[0.875rem] text-roca">
              {t('Palmeras de los recortes de revista:')}{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Light_blue_sky_(Unsplash).jpg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">«Light blue sky» (Unsplash)</a>, Wikimedia Commons, CC0. {t('Recortada del cielo hoja por hoja, para que cada una se meza por separado.')}
            </p>
          </div>
        </section>
        <section aria-labelledby="cr-playa">
          <h2 id="cr-playa" className="font-display text-[1.25rem] font-extrabold">{t('Foto de la playa (portada)')}</h2>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/playa-ferrugem.jpg" alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover" />
            <p className="text-[0.875rem] text-roca">
              Praia da Ferrugem, Garopaba (SC). António João,{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Praia_da_Ferrugem_-Garopaba-SC_-_panoramio.jpg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Wikimedia Commons</a>,{' '}
              <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">CC BY-SA 3.0</a>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
