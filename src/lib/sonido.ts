import { useSyncExternalStore } from 'react';

// Sonido ambiente de playa: olas y gaviotas (Freesound, CC0, ver /creditos). APAGADO por defecto:
// en una tienda el audio que suena solo invade; quien lo quiere lo enciende y la elección se guarda.
// Si quedó encendido, vuelve a sonar recién con el primer toque o tecla (los navegadores no dejan
// reproducir audio sin un gesto de la persona). Se pausa cuando la pestaña no está a la vista.
// El bucle se arma una sola vez al cargar: los últimos segundos se funden con los primeros, así no
// se oye el salto al volver a empezar.
const CLAVE = 'quila-sonido';
const ARCHIVO = '/sonidos/playa.mp3';
const VOLUMEN_MAX = 0.6; // el volumen 100 % de la barra (el archivo está grabado fuerte)
const CLAVE_VOL = 'quila-volumen';
const FUNDIDO = 3; // segundos que se cruzan el final y el comienzo del bucle

const leer = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; } };
let encendido = typeof window === 'undefined' ? false : leer();
// nivel de la barra, 0 a 1 (por defecto a media altura)
const leerVol = () => { try { const v = Number(localStorage.getItem(CLAVE_VOL)); return localStorage.getItem(CLAVE_VOL) !== null && v >= 0 && v <= 1 ? v : 0.55; } catch { return 0.55; } };
let volumen = typeof window === 'undefined' ? 0.55 : leerVol();
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

let ctx: AudioContext | null = null;
let ganancia: GainNode | null = null;
let fuente: AudioBufferSourceNode | null = null;
let bucle: AudioBuffer | null = null;
let cargando: Promise<AudioBuffer> | null = null;

function armarBucle(b: AudioBuffer, c: AudioContext): AudioBuffer {
  const n = Math.floor(FUNDIDO * b.sampleRate);
  const largo = b.length - n;
  const out = c.createBuffer(b.numberOfChannels, largo, b.sampleRate);
  for (let ch = 0; ch < b.numberOfChannels; ch++) {
    const src = b.getChannelData(ch), dst = out.getChannelData(ch);
    dst.set(src.subarray(0, largo));
    // el comienzo recibe el final: fundido de igual potencia
    for (let i = 0; i < n; i++) {
      const x = i / n;
      dst[i] = src[i] * Math.sin((x * Math.PI) / 2) + src[largo + i] * Math.cos((x * Math.PI) / 2);
    }
  }
  return out;
}

async function sonar() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    ganancia = ctx.createGain();
    ganancia.gain.value = 0;
    ganancia.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined);
  if (!bucle) {
    cargando ??= fetch(ARCHIVO).then((r) => r.arrayBuffer()).then((a) => ctx!.decodeAudioData(a)).then((b) => armarBucle(b, ctx!));
    bucle = await cargando.catch(() => null);
    if (!bucle) return;
  }
  if (!encendido || fuente) return;
  fuente = ctx.createBufferSource();
  fuente.buffer = bucle;
  fuente.loop = true;
  fuente.connect(ganancia!);
  fuente.start();
  const t = ctx.currentTime;
  ganancia!.gain.cancelScheduledValues(t);
  ganancia!.gain.setValueAtTime(ganancia!.gain.value, t);
  ganancia!.gain.linearRampToValueAtTime(volumen * VOLUMEN_MAX, t + 2);
}

function callar() {
  if (!ctx || !ganancia || !fuente) return;
  const f = fuente;
  fuente = null;
  const t = ctx.currentTime;
  ganancia.gain.cancelScheduledValues(t);
  ganancia.gain.setValueAtTime(ganancia.gain.value, t);
  ganancia.gain.linearRampToValueAtTime(0, t + 0.8);
  f.stop(t + 0.85);
}

// Ola al cambiar de página: una ola sacada del MISMO sonido de playa del ambiente (playa.mp3,
// jackmichaelking, CC0), así calza con el fondo. La eligió Esteban de oído entre cuatro versiones
// (16-nov, la "D"): las hechas con barridos de filtro sonaban a swoosh genérico, no a mar.
//  - casi sin filtro: solo se quita el retumbo de micrófono (<45 Hz); el cuerpo grave es lo que suena a mar;
//  - entra en 0,3 s, se sostiene y se desvanece con una curva suave (coseno) en el último tramo;
//  - mientras suena, el ambiente baja a la mitad y vuelve despacio;
//  - nunca idéntica (tono ±3 %), algo más baja si se navega seguido y nada si fue hace menos de 0,9 s.
// Solo suena con el sonido encendido y sigue la barra de volumen. Todo se ajusta con estos números.
const PASO_DESDE = 74.2; // s de playa.mp3 donde empieza la ola
const PASO_DURA = 2.4; // s que suena
const PASO_ENTRA = 0.3; // s de entrada
const PASO_SALE = 1.0; // s del desvanecimiento final (suave)
const PASO_NIVEL = 3.5; // respecto del ambiente (la ola está grabada lejos: va más fuerte que el fondo)
const PASO_BAJA_AMBIENTE = 0.5; // el ambiente baja a esta fracción mientras pasa la ola
const PASO_MIN_ENTRE = 900; // ms: más seguido que esto, no suena
const PASO_SEGUIDO = 6000; // ms: dentro de este rato suena algo más bajo
let ultimoPaso = -Infinity;
let racha = 0;

/** Curva de desvanecimiento: de 1 a 0 con forma de coseno (empieza a bajar apenas y termina en cero sin corte). */
function curvaSalida(nivel: number) {
  const n = 64;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) c[i] = nivel * Math.cos(((i / (n - 1)) * Math.PI) / 2) ** 2;
  return c;
}

export function sonarPasoOla() {
  // usa el mismo audio del ambiente: si aún no está cargado, se carga (y esta vez no suena)
  if (!encendido || !ctx || ctx.state !== 'running') return;
  if (!bucle) { void sonar(); return; }
  const ahora = performance.now();
  const desde = ahora - ultimoPaso;
  if (desde < PASO_MIN_ENTRE) return;
  racha = desde < PASO_SEGUIDO ? Math.min(racha + 1, 3) : 0;
  ultimoPaso = ahora;
  const normal = volumen * VOLUMEN_MAX;
  const nivel = normal * PASO_NIVEL * [1, 0.88, 0.78, 0.7][racha];
  if (nivel <= 0.0002) return;

  const c = ctx;
  const t = c.currentTime + 0.01;
  const f = c.createBufferSource();
  f.buffer = bucle;
  f.playbackRate.value = 0.97 + Math.random() * 0.06;
  const grave = c.createBiquadFilter();
  grave.type = 'highpass'; grave.frequency.value = 45;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(nivel, t + PASO_ENTRA);
  g.gain.setValueCurveAtTime(curvaSalida(nivel), t + PASO_DURA - PASO_SALE, PASO_SALE);
  f.connect(grave).connect(g).connect(c.destination);
  f.start(t, PASO_DESDE, PASO_DURA + 0.1);

  // el ambiente se aparta mientras pasa la ola y vuelve despacio
  if (ganancia && fuente) {
    ganancia.gain.cancelScheduledValues(t);
    ganancia.gain.setValueAtTime(ganancia.gain.value, t);
    ganancia.gain.linearRampToValueAtTime(normal * PASO_BAJA_AMBIENTE, t + 0.3);
    ganancia.gain.setValueAtTime(normal * PASO_BAJA_AMBIENTE, t + PASO_DURA * 0.7);
    ganancia.gain.linearRampToValueAtTime(normal, t + PASO_DURA + 1);
  }
}

export function cambiarSonido(v: boolean) {
  encendido = v;
  try { localStorage.setItem(CLAVE, v ? '1' : '0'); } catch { /* dura la visita */ }
  if (v) void sonar(); else callar();
  avisar();
}

if (typeof window !== 'undefined') {
  // Quedó encendido de una visita anterior: espera el primer gesto para sonar
  const primerGesto = () => {
    if (encendido) void sonar();
    window.removeEventListener('pointerdown', primerGesto);
    window.removeEventListener('keydown', primerGesto);
  };
  window.addEventListener('pointerdown', primerGesto);
  window.addEventListener('keydown', primerGesto);
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.visibilityState === 'hidden') void ctx.suspend();
    else if (encendido) void ctx.resume();
  });
}

// Solo en desarrollo: al editar este archivo, Vite lo reemplaza en caliente y el audio del módulo
// viejo quedaba sonando huérfano (el botón y la barra ya controlaban el módulo nuevo). Se cierra.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    void ctx?.close();
    ctx = null; ganancia = null; fuente = null;
  });
}

/** Cambia el nivel (0 a 1). Con sonido sonando, el cambio se oye al tiro (rampa corta, sin chasquidos). */
export function cambiarVolumen(v: number) {
  volumen = Math.min(1, Math.max(0, v));
  try { localStorage.setItem(CLAVE_VOL, String(volumen)); } catch { /* dura la visita */ }
  if (ctx && ganancia && fuente) {
    const t = ctx.currentTime;
    ganancia.gain.cancelScheduledValues(t);
    ganancia.gain.setValueAtTime(ganancia.gain.value, t);
    ganancia.gain.linearRampToValueAtTime(volumen * VOLUMEN_MAX, t + 0.08);
  }
  avisar();
}
export function useVolumen(): [number, (v: number) => void] {
  const v = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => volumen, () => 0.55);
  return [v, cambiarVolumen];
}

export function useSonido(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => encendido, () => false);
  return [v, cambiarSonido];
}
