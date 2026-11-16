import { useEffect, useState } from 'react';
import { CONDICIONES } from '../data';

/** Minutos desde medianoche en la hora de la playa (Brasil). */
function minutosEnLaPlaya() {
  const [h, m] = new Date()
    .toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' })
    .split(':')
    .map(Number);
  return h * 60 + m;
}
const [ABRE, CIERRA] = CONDICIONES.horario.split('–').map((x) => {
  const [h, m] = x.trim().split(':').map(Number);
  return h * 60 + m;
});

/** ¿Está abierto el local ahora, según el horario y la hora de Brasil? Se revisa cada minuto. */
export function useAbiertoAhora() {
  const [ahora, setAhora] = useState(minutosEnLaPlaya);
  useEffect(() => {
    const id = window.setInterval(() => setAhora(minutosEnLaPlaya()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return ahora >= ABRE && ahora < CIERRA;
}
