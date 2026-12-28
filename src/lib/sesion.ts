import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ErrorApi, textoError } from './api';

// Sesión del dueño o del trabajador y los datos de su pantalla. La sesión es una cookie que solo lee el
// servidor: aquí se sabe si vale porque los datos llegan o porque responde 401.

type Rol = 'dueno' | 'trabajador';
const RUTA: Record<Rol, string> = { dueno: '/panel', trabajador: '/mostrador' };
const CADA_MS = 30_000;
/** Sin uso por este rato, deja de consultar: una pantalla olvidada no gasta la base gratuita. */
const INACTIVO_MS = 15 * 60_000;

export function usePantalla<T>(rol: Rol) {
  const [estado, setEstado] = useState<'cargando' | 'fuera' | 'dentro' | 'error'>('cargando');
  const [datos, setDatos] = useState<T | null>(null);
  const pedido = useRef(0);

  const recargar = useCallback(async () => {
    const n = ++pedido.current;
    try {
      const d = await api<T>('GET', RUTA[rol]);
      if (n !== pedido.current) return; // llegó tarde: ya hay una lectura más nueva
      setDatos(d);
      setEstado('dentro');
    } catch (e) {
      if (n !== pedido.current) return;
      if (e instanceof ErrorApi && e.estado === 401) {
        setDatos(null);
        setEstado('fuera');
      } else setEstado((previo) => (previo === 'dentro' ? previo : 'error'));
    }
  }, [rol]);

  useEffect(() => { void recargar(); }, [recargar]);

  // Mientras la pantalla está a la vista y en uso, se actualiza sola: así aparecen las reservas de otros equipos
  const dentro = estado === 'dentro';
  useEffect(() => {
    if (!dentro) return;
    let ultimoUso = Date.now();
    const uso = () => { ultimoUso = Date.now(); };
    const alVolver = () => {
      if (document.visibilityState !== 'visible') return;
      uso();
      void recargar();
    };
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - ultimoUso < INACTIVO_MS) void recargar();
    }, CADA_MS);
    window.addEventListener('pointerdown', uso);
    window.addEventListener('keydown', uso);
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', uso);
      window.removeEventListener('keydown', uso);
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [dentro, recargar]);

  /** Devuelve el error a mostrar, o null si entró. */
  async function entrar(acceso: object): Promise<string | null> {
    try {
      await api('POST', '/sesion', { rol, ...acceso });
    } catch (e) {
      return textoError(e);
    }
    await recargar();
    return null;
  }
  async function salir() {
    await api('DELETE', `/sesion/${rol}`).catch(() => undefined);
    pedido.current++;
    setDatos(null);
    setEstado('fuera');
  }
  return { estado, datos, recargar, entrar, salir };
}
