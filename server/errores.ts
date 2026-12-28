/** Error esperable (cupo lleno, fecha pasada…). El texto es la clave en español que la web traduce. */
export class ErrorUso extends Error {
  estado: number;
  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}
