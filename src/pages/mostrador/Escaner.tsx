import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Camera, CameraOff, ImageUp, Keyboard } from 'lucide-react';
import type QrScannerTipo from 'qr-scanner';
import { useIdioma } from '../../i18n/idioma';
import { normalizarCodigo } from '../../lib/mostrador';
import type { UnidadPanel } from '../../lib/simulacion';

// Identifica una tabla física de tres formas: cámara en vivo, foto de la etiqueta o código a mano.
// La librería del escáner (qr-scanner, MIT) se carga solo al abrir la cámara.
export function Escaner({ unidades, onUnidad, titulo }: { unidades: UnidadPanel[]; onUnidad: (u: UnidadPanel) => void; titulo: string }) {
  const { t } = useIdioma();
  const video = useRef<HTMLVideoElement>(null);
  const escaner = useRef<QrScannerTipo | null>(null);
  const [camara, setCamara] = useState<'apagada' | 'iniciando' | 'activa'>('apagada');
  const [aviso, setAviso] = useState('');
  const [texto, setTexto] = useState('');

  const buscar = (codigo: string) => unidades.find((u) => u.codigo === normalizarCodigo(codigo));

  function leido(dato: string) {
    const u = buscar(dato);
    if (u) {
      apagar();
      setAviso('');
      onUnidad(u);
    } else {
      setAviso(t('Leí "{codigo}", pero no es una tabla del local.').replace('{codigo}', dato.slice(0, 30)));
    }
  }

  function apagar() {
    escaner.current?.stop();
    escaner.current?.destroy();
    escaner.current = null;
    setCamara('apagada');
  }

  async function encender() {
    setAviso('');
    setCamara('iniciando');
    try {
      const { default: QrScanner } = await import('qr-scanner');
      if (!video.current) return;
      const s = new QrScanner(video.current, (r) => leido(r.data), {
        preferredCamera: 'environment',
        highlightScanRegion: true,
        highlightCodeOutline: true,
        maxScansPerSecond: 8,
      });
      escaner.current = s;
      await s.start();
      setCamara('activa');
    } catch {
      apagar();
      setAviso(t('No pude abrir la cámara. Revisa el permiso del navegador, o usa una foto o el código.'));
    }
  }

  async function desdeFoto(archivo: File | undefined) {
    if (!archivo) return;
    setAviso('');
    try {
      const { default: QrScanner } = await import('qr-scanner');
      const r = await QrScanner.scanImage(archivo, { returnDetailedScanResult: true });
      leido(r.data);
    } catch {
      setAviso(t('No encontré un QR en la foto. Acércate a la etiqueta o escribe el código.'));
    }
  }

  useEffect(() => () => apagar(), []);

  const q = normalizarCodigo(texto);
  const sugerencias = texto.trim().length >= 2
    ? unidades.filter((u) => u.codigo.includes(q) || `${u.tabla.nombre} ${u.unidadNombre}`.toLowerCase().includes(texto.trim().toLowerCase())).slice(0, 6)
    : [];

  function enviar(e: FormEvent) {
    e.preventDefault();
    const u = buscar(texto) ?? (sugerencias.length === 1 ? sugerencias[0] : undefined);
    if (u) {
      setTexto('');
      onUnidad(u);
    } else setAviso(t('No hay ninguna tabla con el código "{codigo}".').replace('{codigo}', q));
  }

  return (
    <section className="rounded-md border border-linea bg-espuma p-4 md:p-6" aria-label={titulo}>
      <h2 className="font-display text-[1.25rem] font-extrabold">{titulo}</h2>

      {/* Cámara */}
      <div className={`relative mt-4 overflow-hidden rounded-md bg-tinta ${camara === 'apagada' ? 'hidden' : ''}`}>
        <video ref={video} className="aspect-[4/3] w-full object-cover" muted playsInline />
        {camara === 'iniciando' && <p className="absolute inset-0 flex items-center justify-center text-arena">{t('Abriendo la cámara…')}</p>}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {camara === 'apagada' ? (
          <button type="button" onClick={encender} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-md bg-tinta px-4 text-[1rem] font-bold text-arena hover:bg-tinta/85">
            <Camera size={22} aria-hidden="true" /> {t('Escanear QR con la cámara')}
          </button>
        ) : (
          <button type="button" onClick={apagar} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-md border-2 border-tinta px-4 text-[1rem] font-bold">
            <CameraOff size={22} aria-hidden="true" /> {t('Apagar cámara')}
          </button>
        )}
        <label className="inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-tinta px-4 text-[1rem] font-bold hover:bg-arena">
          <ImageUp size={22} aria-hidden="true" /> {t('Sacar foto a la etiqueta')}
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { desdeFoto(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      </div>

      {/* Código a mano */}
      <form onSubmit={enviar} className="mt-5">
        <label htmlFor="codigo-manual" className="flex items-center gap-2 text-[0.9375rem] font-semibold">
          <Keyboard size={18} aria-hidden="true" /> {t('O escribe el código de la etiqueta')}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="codigo-manual"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="SB-244-A"
            className="min-h-14 min-w-0 flex-1 rounded-md border-2 border-linea bg-white px-4 font-mono text-[1.25rem] font-bold uppercase tracking-wide focus:border-tinta"
          />
          <button type="submit" className="min-h-14 rounded-md bg-copihue px-5 text-[1rem] font-bold text-espuma hover:bg-copihue-oscuro">{t('Buscar')}</button>
        </div>
        {sugerencias.length > 0 && (
          <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[repeat(2,minmax(0,1fr))]" aria-label={t('Coincidencias')}>
            {sugerencias.map((u) => (
              <li key={u.clave}>
                <button type="button" onClick={() => { setTexto(''); onUnidad(u); }} className="flex min-h-12 w-full items-center gap-3 rounded-md border border-linea bg-white px-3 py-2.5 text-left hover:border-tinta">
                  <span className="shrink-0 whitespace-nowrap rounded bg-tinta px-1.5 py-0.5 font-mono text-[0.8125rem] font-bold text-arena">{u.codigo}</span>
                  <span className="min-w-0 text-[0.875rem] leading-snug"><span className="font-semibold">{u.tabla.nombre}</span> · {t(u.unidadNombre)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
      <p className="mt-3 min-h-6 text-[0.9375rem] font-semibold text-peligro" role="status">{aviso}</p>
    </section>
  );
}
