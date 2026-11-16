import { useSyncExternalStore } from 'react';

// Sonido ambiente de playa: olas y gaviotas (Freesound, CC0, ver /creditos). APAGADO por defecto:
// en una tienda el audio que suena solo invade; quien lo quiere lo enciende y la elección se guarda.
// Si quedó encendido, vuelve a sonar recién con el primer toque o tecla (los navegadores no dejan
// reproducir audio sin un gesto de la persona). Se pausa cuando la pestaña no está a la vista.
// El bucle se arma una sola vez al cargar: los últimos segundos se funden con los primeros, así no
// se oye el salto al volver a empezar.
const CLAVE = 'quila-sonido';
const ARCHIVO = '/sonidos/playa.mp3';
const VOLUMEN = 0.32;
const FUNDIDO = 3; // segundos que se cruzan el final y el comienzo del bucle

const leer = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch { return false; } };
let encendido = typeof window === 'undefined' ? false : leer();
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
  ganancia!.gain.linearRampToValueAtTime(VOLUMEN, t + 2);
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

export function useSonido(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => encendido, () => false);
  return [v, cambiarSonido];
}
