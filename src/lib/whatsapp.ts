import { NEGOCIO } from '../data';

// Enlace a WhatsApp con el mensaje ya escrito. Abre la app en el teléfono o WhatsApp Web en el computador.
export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
