// Comunicación con el servidor. Los errores traen un texto en español que es la clave de traducción.

export class ErrorApi extends Error {
  /** Código HTTP; 0 si no hubo respuesta. */
  estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

const SIN_CONEXION = 'No pudimos conectar con el servidor. Revisa tu conexión y prueba de nuevo.';
// El servidor gratuito se duerme sin visitas y puede tardar cerca de un minuto en despertar.
const ESPERA_MS = 90_000;

export async function api<T>(metodo: 'GET' | 'POST' | 'PATCH' | 'DELETE', ruta: string, cuerpo?: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
  } catch {
    throw new ErrorApi(0, SIN_CONEXION);
  }
  if (r.status === 204) return undefined as T;
  const datos = await r.json().catch(() => null);
  if (!r.ok || datos === null) throw new ErrorApi(r.status, (datos as { error?: string } | null)?.error ?? SIN_CONEXION);
  return datos as T;
}

// El último envío sin respuesta. Si se repite igual (doble clic, reintento tras un corte) lleva el mismo
// identificador y el servidor no lo duplica; si cambió algo, es un envío nuevo.
let pendiente: { contenido: string; id: string } | null = null;

// crypto.randomUUID no existe al abrir la web por http desde otro equipo de la red; esto sí
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join('');
}

/** POST que crea algo: se puede repetir sin miedo a duplicar. */
export async function crear<T>(ruta: string, cuerpo: object): Promise<T> {
  const contenido = ruta + JSON.stringify(cuerpo);
  if (pendiente?.contenido !== contenido) pendiente = { contenido, id: uuid() };
  const r = await api<T>('POST', ruta, { ...cuerpo, solicitud: pendiente.id });
  pendiente = null;
  return r;
}

/** Texto (clave de traducción) de cualquier error. */
export const textoError = (e: unknown) => (e instanceof ErrorApi ? e.message : 'Algo falló en el servidor. Prueba de nuevo en un momento.');

/** Despierta el servidor apenas se abre el sitio, para que responda rápido al llegar a reservar. */
export function despertar() {
  fetch('/api/vivo').catch(() => undefined);
}
