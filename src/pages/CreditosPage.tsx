import { Link } from 'react-router-dom';
import { TABLAS } from '../data';
import { Credito } from '../components/Galeria';
import { Titulo } from '../components/ui';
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
      <Titulo as="h1">{t('Créditos de fotos')}</Titulo>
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
        <section aria-labelledby="cr-rack">
          <h2 id="cr-rack" className="font-display text-[1.25rem] font-extrabold">{t('Rack de la portada')}</h2>
          <p className="mt-3 text-[0.875rem] text-roca">
            {t('Las tablas del rack salen de las fotos de arriba, recortadas y ajustadas a su largo y ancho reales. Además:')}
          </p>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/tablas/rack/longboard-9-2.webp" alt="" loading="lazy" className="h-20 w-10 shrink-0 rounded-lg object-contain" />
            <p className="text-[0.875rem] text-roca">
              Longboard 279 cm: «Aw yeah! #new #surfboard», derekadk,{' '}
              <a href="https://www.flickr.com/photos/85378100@N00/8285555433" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Flickr</a>,{' '}
              <a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">CC BY-SA 2.0</a>. {t('Recortada y ajustada a su forma.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/tablas/rack/fish-5-7.webp" alt="" loading="lazy" className="h-20 w-10 shrink-0 rounded-lg object-contain" />
            <p className="text-[0.875rem] text-roca">
              Fish 170 cm:{' '}
              <a href="https://unsplash.com/es/fotos/una-tabla-de-surf-blanca-descansa-sobre-hierba-verde-QOVQoqLfxyc" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Recortada y ajustada a su forma.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/tablas/rack/longboard-9-0.webp" alt="" loading="lazy" className="h-20 w-10 shrink-0 rounded-lg object-contain" />
            <p className="text-[0.875rem] text-roca">
              Longboard 274 cm:{' '}
              <a href="https://unsplash.com/es/fotos/mujer-con-camisa-de-manga-larga-a-rayas-grises-y-blancas-sosteniendo-una-tabla-de-surf-marron-0yEgAmO5TGk" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Recortada y ajustada a su forma.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/tablas/rack/softboard-7-0.webp" alt="" loading="lazy" className="h-20 w-10 shrink-0 rounded-lg object-contain" />
            <p className="text-[0.875rem] text-roca">
              Softboard 213 cm:{' '}
              <a href="https://unsplash.com/es/fotos/tabla-de-surf-roja-en-la-orilla-de-la-playa-durante-el-dia-yG9x3th3GYI" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Recortada y ajustada a su forma.')}
            </p>
          </div>
          <div className="mt-3 flex gap-3 rounded-xl bg-espuma p-3">
            <img src="/fotos/tablas/rack/softboard-8-0.webp" alt="" loading="lazy" className="h-20 w-10 shrink-0 rounded-lg object-contain" />
            <p className="text-[0.875rem] text-roca">
              Softboard 244 cm:{' '}
              <a href="https://unsplash.com/es/fotos/una-tabla-de-remo-verde-azulado-se-apoya-contra-un-edificio-gZ_xpytOWp8" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
              <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Recortada y ajustada a su forma.')}
            </p>
          </div>
        </section>
        <section aria-labelledby="cr-ola">
          <h2 id="cr-ola" className="font-display text-[1.25rem] font-extrabold">{t('La ola del surfista')}</h2>
          <p className="mt-3 text-[0.875rem] text-roca">
            {t('Foto')}: byronetmedia, Teahupo'o,{' '}<a href="https://unsplash.com/es/fotos/un-hombre-montando-una-ola-encima-de-una-tabla-de-surf-vUg96ujmmVc" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
            <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Separada en piezas que se mueven por separado.')}
          </p>
          <p className="mt-2 text-[0.875rem] text-roca">
            {t('Sombras de palmera')}:{' '}
            <a href="https://unsplash.com/es/fotos/palmera-verde-bajo-el-cielo-azul-0T6iNkEqrW8" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>,{' '}
            <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>.
          </p>
        </section>
        <section aria-labelledby="cr-sonido">
          <h2 id="cr-sonido" className="font-display text-[1.25rem] font-extrabold">{t('Sonido de playa')}</h2>
          <p className="mt-3 text-[0.875rem] text-roca">
            «Gentle ocean waves birdsong and gull», jackmichaelking,{' '}
            <a href="https://freesound.org/people/jackmichaelking/sounds/518637/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Freesound</a>, CC0.
          </p>
        </section>
        <section aria-labelledby="cr-cosas">
          <h2 id="cr-cosas" className="font-display text-[1.25rem] font-extrabold">{t('Cosas de playa en la arena')}</h2>
          <p className="mt-3 text-[0.875rem] text-roca">
            {t('Estrella de mar blanca')}:{' '}<a href="https://unsplash.com/es/fotos/una-estrella-de-mar-blanca-acostada-en-la-cima-de-una-playa-de-arena-4GleSU27wow" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a> · 
            {t('Estrella de mar naranja')}:{' '}<a href="https://unsplash.com/es/fotos/una-estrella-de-mar-amarilla-tendida-en-una-playa-rocosa-kYYTKp7PBQg" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a> · 
            {t('Galleta de mar')}:{' '}<a href="https://unsplash.com/es/fotos/fotografia-de-primer-plano-de-piedra-blanca-IqbTUbkBFS4" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a> · 
            {t('Conchas')}:{' '}<a href="https://unsplash.com/es/fotos/conchas-marinas-blancas-y-marrones-sobre-arena-gris-XIN7Omy0DTw" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a> · 
            {t('Piedras')}:{' '}<a href="https://unsplash.com/es/fotos/un-primer-plano-de-guijarros-blancos-y-negros-Z8qWzlxDOXQ" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a> · 
            {t('Chancla y estrellitas')}:{' '}<a href="https://unsplash.com/es/fotos/chanclas-de-verano-y-estrellas-de-mar-sobre-arena-calida-z2EpWi2Uvxk" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">Unsplash</a>. 
            <a href="https://unsplash.com/license" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-tinta">{t('licencia de Unsplash')}</a>. {t('Recortadas de la foto y con la luz ajustada a la arena.')}
          </p>
        </section>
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
              {t('Cortada en piezas de papel (cielo, franjas de mar, arena y orilla) para la portada.')}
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
