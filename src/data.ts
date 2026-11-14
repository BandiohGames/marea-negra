import { UNIDADES } from './unidades';

// Datos de demostración. Precios, nombres y medidas son ilustrativos.
// Los nombres de instructores, las opiniones y las ubicaciones son ejemplos; reemplazar antes de publicar.

export type Nivel = 'Principiante' | 'Intermedio' | 'Avanzado' | 'Todos';
export type Categoria = 'Infantil' | 'Softboard' | 'Mid-Length' | 'Fish' | 'Shortboard' | 'Longboard';

export const CATEGORIAS: { id: Categoria; descripcion: string }[] = [
  { id: 'Infantil', descripcion: 'Tablas de espuma para niños. Ligeras, blandas y fáciles de manejar.' },
  { id: 'Softboard', descripcion: 'Espuma y estabilidad. La mejor opción para aprender y para días de olas chicas.' },
  { id: 'Mid-Length', descripcion: 'El punto medio: velocidad para el traslado y control para olas con más pared.' },
  { id: 'Fish', descripcion: 'Cortas, anchas y con dos quillas. Para olas blandas y mar cristalino.' },
  { id: 'Shortboard', descripcion: 'Para surfistas con técnica. Responden rápido y piden pared con fuerza.' },
  { id: 'Longboard', descripcion: 'Largas y estables. Para olas largas, recorridos tendidos y calma.' },
];

export interface Tabla {
  slug: string;
  nombre: string;
  categoria: Categoria;
  nivel: Nivel;
  largo: string; // pies y pulgadas
  largoCm: number;
  ancho: string;
  anchoCm: number;
  grosor: string;
  grosorCm: number;
  litros: number;
  quillas: string;
  olaIdeal: string;
  precioMedioDia: number;
  precioDia: number;
  stock: number;
  descripcion: string;
  sensacion: string;
  acento: string; // color de fondo del panel visual
  foto: string; // foto genérica antigua; se usa solo si el modelo no tiene unidades con foto
  /** Unidades físicas del modelo: cada una con su diseño y su foto. El stock es la cantidad de unidades. */
  unidades: Unidad[];
}

export interface CreditoFoto {
  autor: string;
  licencia: string;
  licenciaUrl: string;
  fuente: string;
  recortada: boolean;
}

export interface Unidad {
  id: string;
  /** Nombre del diseño, por ejemplo "Roja a rayas". */
  nombre: string;
  foto?: string;
  fotoChica?: string;
  ancho?: number;
  alto?: number;
  credito?: CreditoFoto;
}

const TABLAS_BASE: Omit<Tabla, 'unidades'>[] = [
  {
    slug: 'softboard-infantil-150',
    nombre: 'Softboard infantil 150 cm',
    categoria: 'Infantil',
    nivel: 'Principiante',
    largo: '5\'0"',
    largoCm: 152,
    ancho: '19"',
    anchoCm: 48,
    grosor: '3"',
    grosorCm: 7.6,
    litros: 35,
    quillas: 'Quillas de seguridad',
    olaIdeal: '0,3 m a 0,8 m · espuma',
    precioMedioDia: 50,
    precioDia: 60,
    stock: 2,
    descripcion: 'Tabla de espuma pensada para niños que se están iniciando. Liviana, blanda y sin filos.',
    sensacion: 'Flota como un colchón: el niño rema solo y se para sin miedo a pegarse.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-playa.jpg',
  },
  {
    slug: 'softboard-infantil-170',
    nombre: 'Softboard infantil 170 cm',
    categoria: 'Infantil',
    nivel: 'Principiante',
    largo: '5\'7"',
    largoCm: 170,
    ancho: '20"',
    anchoCm: 51,
    grosor: '3 1/8"',
    grosorCm: 8,
    litros: 42,
    quillas: 'Quillas de seguridad',
    olaIdeal: '0,4 m a 1,0 m · espuma y pared suave',
    precioMedioDia: 55,
    precioDia: 65,
    stock: 2,
    descripcion: 'El paso siguiente para niños más altos o más seguros. Mantiene la espuma y gana estabilidad.',
    sensacion: 'Se parece a la tabla grande, pero perdona más y se maneja con una mano.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-playa.jpg',
  },
  {
    slug: 'softboard-8-0',
    nombre: 'Softboard 244 cm',
    categoria: 'Softboard',
    nivel: 'Principiante',
    largo: '8\'0"',
    largoCm: 244,
    ancho: '22 1/2"',
    anchoCm: 57,
    grosor: '3 1/8"',
    grosorCm: 8,
    litros: 88,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,5 m a 1,2 m · espuma y pared suave',
    precioMedioDia: 85,
    precioDia: 100,
    stock: 3,
    descripcion: 'La tabla más estable del quiver. Flota de sobra, pesa poco y perdona las caídas: ideal para tomar la primera ola de verdad.',
    sensacion: 'Se siente como sentarse en un sillón: remas rápido y te paras sin pelear con la tabla.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'softboard-6-6',
    nombre: 'Softboard 198 cm',
    categoria: 'Softboard',
    nivel: 'Principiante',
    largo: '6\'6"',
    largoCm: 198,
    ancho: '21"',
    anchoCm: 53,
    grosor: '2 7/8"',
    grosorCm: 7.3,
    litros: 52,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,6 m a 1,5 m · pared suave y espuma',
    precioMedioDia: 80,
    precioDia: 90,
    stock: 2,
    descripcion: 'El paso siguiente al softboard grande. Más ágil para girar, todavía muy amable en olas chicas.',
    sensacion: 'Gira más rápido que la de 244 cm sin perder la sensación de flotar.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'softboard-7-0',
    nombre: 'Softboard 213 cm',
    categoria: 'Softboard',
    nivel: 'Principiante',
    largo: '7\'0"',
    largoCm: 213,
    ancho: '21 3/4"',
    anchoCm: 55,
    grosor: '3"',
    grosorCm: 7.6,
    litros: 70,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,5 m a 1,3 m · espuma y pared suave',
    precioMedioDia: 80,
    precioDia: 95,
    stock: 2,
    descripcion: 'Un equilibrio entre estabilidad y maniobra. Buena para quien ya se para con confianza.',
    sensacion: 'Remas con soltura y te sientes seguro en el primer giro.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'mid-7-2',
    nombre: 'Mid-Length 218 cm',
    categoria: 'Mid-Length',
    nivel: 'Intermedio',
    largo: '7\'2"',
    largoCm: 218,
    ancho: '21 1/4"',
    anchoCm: 54,
    grosor: '2 3/4"',
    grosorCm: 7,
    litros: 48.5,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,8 m a 1,8 m · olas con forma y pared media',
    precioMedioDia: 85,
    precioDia: 100,
    stock: 1,
    descripcion: 'Un híbrido entre longboard y shortboard. Mucha velocidad en el traslado y control suficiente para olas con más pared.',
    sensacion: 'Remas con facilidad, bajas la pared con confianza y no te cuesta girar.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-rack.jpg',
  },
  {
    slug: 'mid-7-6',
    nombre: 'Mid-Length 229 cm',
    categoria: 'Mid-Length',
    nivel: 'Intermedio',
    largo: '7\'6"',
    largoCm: 229,
    ancho: '22"',
    anchoCm: 56,
    grosor: '2 7/8"',
    grosorCm: 7.3,
    litros: 60,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,8 m a 1,8 m · olas largas con forma',
    precioMedioDia: 85,
    precioDia: 105,
    stock: 1,
    descripcion: 'Más largo y con más volumen que el 218. Para olas de forma larga y recorridos más tendidos.',
    sensacion: 'Cubre bien la ola y se siente firme en la remada.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-pared.jpg',
  },
  {
    slug: 'fish-5-10',
    nombre: 'Fish 178 cm',
    categoria: 'Fish',
    nivel: 'Intermedio',
    largo: '5\'10"',
    largoCm: 178,
    ancho: '20 1/4"',
    anchoCm: 51,
    grosor: '2 1/2"',
    grosorCm: 6.4,
    litros: 33.5,
    quillas: 'Twin fin',
    olaIdeal: '0,6 m a 1,5 m · olas blandas, mar cristalino',
    precioMedioDia: 90,
    precioDia: 110,
    stock: 1,
    descripcion: 'Corta, ancha y con dos quillas. Acelera en olas lentas y se siente suelta en cada curva.',
    sensacion: 'Un juguete de velocidad: cuando las olas son blandas, es la tabla que más te divierte.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-rack.jpg',
  },
  {
    slug: 'fish-5-7',
    nombre: 'Fish retro 170 cm',
    categoria: 'Fish',
    nivel: 'Intermedio',
    largo: '5\'7"',
    largoCm: 170,
    ancho: '20"',
    anchoCm: 51,
    grosor: '2 3/8"',
    grosorCm: 6,
    litros: 36,
    quillas: 'Twin fin',
    olaIdeal: '0,6 m a 1,4 m · olas blandas y rápidas',
    precioMedioDia: 85,
    precioDia: 105,
    stock: 1,
    descripcion: 'Versión con contorno clásico y cola de horquilla. Para surfear con estilo en olas lentas.',
    sensacion: 'Se desliza y gira con una curva redonda, casi sin esfuerzo.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-playa.jpg',
  },
  {
    slug: 'longboard-9-0',
    nombre: 'Longboard viaje 274 cm',
    categoria: 'Longboard',
    nivel: 'Principiante',
    largo: '9\'0"',
    largoCm: 274,
    ancho: '22 1/2"',
    anchoCm: 57,
    grosor: '3 1/8"',
    grosorCm: 7.9,
    litros: 70,
    quillas: 'Single fin',
    olaIdeal: '0,5 m a 1,2 m · olas largas y tranquilas',
    precioMedioDia: 75,
    precioDia: 90,
    stock: 2,
    descripcion: 'Longboard de viaje con punta redonda. Estable para aprender y con buen recorrido.',
    sensacion: 'La ola se alarga contigo: avanzas sin prisa y con control.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'longboard-9-2',
    nombre: 'Longboard 279 cm',
    categoria: 'Longboard',
    nivel: 'Principiante',
    largo: '9\'2"',
    largoCm: 279,
    ancho: '22 3/4"',
    anchoCm: 58,
    grosor: '3 1/4"',
    grosorCm: 8.3,
    litros: 75,
    quillas: 'Single fin',
    olaIdeal: '0,5 m a 1,2 m · olas largas y tranquilas',
    precioMedioDia: 80,
    precioDia: 95,
    stock: 2,
    descripcion: 'Para tomar olas largas con calma. Recorridos lentos, caminar por la tabla y disfrutar del paisaje.',
    sensacion: 'Silencio y espacio: la tabla avanza sola y tú decides cuándo cambiar de dirección.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-pared.jpg',
  },
  {
    slug: 'shortboard-6-0',
    nombre: 'Shortboard 183 cm',
    categoria: 'Shortboard',
    nivel: 'Avanzado',
    largo: '6\'0"',
    largoCm: 183,
    ancho: '18 7/8"',
    anchoCm: 48,
    grosor: '2 1/4"',
    grosorCm: 5.7,
    litros: 30,
    quillas: 'Thruster FCS II',
    olaIdeal: '1,2 m a 2,5 m · pared con fuerza',
    precioMedioDia: 90,
    precioDia: 110,
    stock: 1,
    descripcion: 'Para quien ya controla la pared. Responde rápido y pide técnica: no es para aprender, es para afinar.',
    sensacion: 'Cada giro se nota. Si entras bien, la tabla te devuelve la energía de la ola.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-playa.jpg',
  },
  {
    slug: 'shortboard-5-11',
    nombre: 'Shortboard performance 180 cm',
    categoria: 'Shortboard',
    nivel: 'Avanzado',
    largo: '5\'11"',
    largoCm: 180,
    ancho: '19"',
    anchoCm: 48,
    grosor: '2 1/8"',
    grosorCm: 5.4,
    litros: 28,
    quillas: 'Thruster FCS II',
    olaIdeal: '1,5 m a 3,0 m · olas con fuerza y tubo',
    precioMedioDia: 90,
    precioDia: 115,
    stock: 1,
    descripcion: 'El modelo más corto y rápido del quiver. Pide un surfista con buena condición física.',
    sensacion: 'Entra directo a la pared y responde al mínimo movimiento de pies.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-pared.jpg',
  },
];

// Une cada modelo con sus unidades. Si un modelo aún no tiene fotos, se crean unidades sin foto
// según su stock, para que la reserva funcione igual.
export const TABLAS: Tabla[] = TABLAS_BASE.map((t) => {
  const unidades: Unidad[] = UNIDADES[t.slug] ?? Array.from({ length: t.stock }, (_, i) => ({ id: `u${i + 1}`, nombre: `Unidad ${i + 1}` }));
  return { ...t, unidades, stock: unidades.length };
});

export function tieneFotos(t: Tabla): boolean {
  return t.unidades.some((u) => !!u.foto);
}

export interface Programa {
  slug: string;
  nombre: string;
  nivel: Nivel;
  modalidad: 'Grupal' | 'Privada 1-a-1' | 'Clínica';
  duracionMin: number;
  maxAlumnos: number;
  /** Precio por persona, en reales. */
  precioBrl: number;
  resumen: string;
  temario: string[];
  incluye: string[];
}

export const PROGRAMAS: Programa[] = [
  {
    slug: 'bautismo-en-espuma',
    nombre: 'Bautismo en Espuma',
    nivel: 'Principiante',
    modalidad: 'Grupal',
    duracionMin: 90,
    maxAlumnos: 4,
    precioBrl: 150,
    resumen: 'Tu primera vez en el mar. Aprendes a leer la espuma, a remar y a ponerte de pie en la orilla.',
    temario: ['Cómo leer el mar y la corriente de retorno', 'Remada y posición sobre la tabla', 'Ponerse de pie en espuma', 'Seguridad y señas con el instructor'],
    incluye: ['Lycra con protección UV', 'Softboard', 'Leash', 'Seguro de la clase'],
  },
  {
    slug: 'transicion-a-la-pared',
    nombre: 'Transición a la Pared',
    nivel: 'Principiante',
    modalidad: 'Grupal',
    duracionMin: 90,
    maxAlumnos: 4,
    precioBrl: 170,
    resumen: 'Para quien ya se para. Se trabaja la pared, el giro de fondo y la entrada a la ola.',
    temario: ['Entrada a la ola (take-off)', 'Giro de fondo básico', 'Lectura de series y rompiente', 'Posición en el line-up'],
    incluye: ['Lycra con protección UV', 'Botines', 'Softboard o mid-length', 'Leash'],
  },
  {
    slug: 'clinica-intermedia',
    nombre: 'Clínica Intermedia',
    nivel: 'Intermedio',
    modalidad: 'Clínica',
    duracionMin: 120,
    maxAlumnos: 4,
    precioBrl: 190,
    resumen: 'Pulir técnica con revisión de video en la playa. Pensado para surfistas que surfean una o dos veces al mes.',
    temario: ['Revisión de video en la arena', 'Cambio de dirección y recortes', 'Elección de tabla según el reporte', 'Lectura de corrientes en la playa de ejemplo'],
    incluye: ['Lycra con protección UV', 'Mid-length o fish', 'Leash', 'Seguro de la clase'],
  },
  {
    slug: 'coaching-privado',
    nombre: 'Coaching Privado 1-a-1',
    nivel: 'Todos',
    modalidad: 'Privada 1-a-1',
    duracionMin: 120,
    maxAlumnos: 1,
    precioBrl: 400,
    resumen: 'Un instructor solo para ti. Se adapta a tu nivel y a las condiciones del día.',
    temario: ['Diagnóstico inicial en el agua', 'Plan de la sesión según el mar', 'Correcciones en tiempo real', 'Resumen y próximos pasos'],
    incluye: ['Lycra con protección UV', 'Tabla según tu nivel', 'Leash', 'Seguro de la clase'],
  },
];

export interface Instructor {
  nombre: string;
  rol: string;
  anios: number;
  especialidad: string;
  idiomas: string;
  bio: string;
}

export const INSTRUCTORES: Instructor[] = [
  {
    nombre: 'Instructor de ejemplo 1',
    rol: 'Jefe de escuela',
    anios: 10,
    especialidad: 'Lectura de olas y seguridad',
    idiomas: 'Portugués, español e inglés',
    bio: 'Texto de ejemplo. Aquí va la historia real del instructor: dónde aprendió, qué olas conoce.',
  },
  {
    nombre: 'Instructor de ejemplo 2',
    rol: 'Instructora',
    anios: 6,
    especialidad: 'Principiantes y niños',
    idiomas: 'Portugués y español',
    bio: 'Texto de ejemplo. Describir el enfoque de enseñanza y la experiencia en la playa.',
  },
];

export const TESTIMONIOS = [
  { autor: 'Nombre de ejemplo', origen: 'Ciudad de ejemplo', servicio: 'Bautismo en Espuma', texto: 'Texto de ejemplo: opinión de alumno para reemplazar con testimonios reales.' },
  { autor: 'Nombre de ejemplo', origen: 'Ciudad de ejemplo', servicio: 'Arriendo Mid-Length 218 cm', texto: 'Texto de ejemplo: opinión de arrendatario para reemplazar con testimonios reales.' },
];

export const FAQ = [
  { cat: 'Arriendos', p: '¿Cómo funciona la reserva?', r: 'Eliges la tabla y las fechas, completas tus datos y envías la solicitud. Te entregamos un código. El pago se hace en el local antes de retirar la tabla.' },
  { cat: 'Arriendos', p: '¿Qué pasa si la tabla ya está reservada?', r: 'El sistema revisa el stock para las fechas que eliges. Si no hay unidades disponibles, te sugerimos otras fechas.' },
  { cat: 'Equipo', p: '¿Necesito traje de neopreno?', r: 'Con agua de 22 a 26 °C no hace falta: una lycra te protege del sol y del roce con la tabla. Si vas a una playa con rocas, arrienda escarpines.' },
  { cat: 'Clases', p: '¿Necesito saber nadar?', r: 'Recomendamos saber nadar. En el Bautismo en Espuma el instructor te acompaña todo el tiempo.' },
  { cat: 'Clima y mar', p: '¿Qué pasa si el mar está cerrado?', r: 'Si las condiciones no son seguras, reprogramamos tu clase o tu arriendo sin costo. El instructor decide ese día.' },
  { cat: 'Cancelaciones', p: '¿Puedo cancelar?', r: 'Cancelaciones con más de 48 horas: devolución completa. Entre 24 y 48 horas: 50 %. Menos de 24 horas: sin devolución, salvo cambio de fecha.' },
  { cat: 'Daños', p: '¿Qué pasa si se daña la tabla?', r: 'Pequeños golpes en el arriendo son normales. Daños graves o pérdida de quillas se cobran según la tabla de reparaciones que te entregamos al retirar.' },
];

export const CONDICIONES = {
  agua: '24 °C',
  traje: 'recomendada (sol fuerte)',
  swell: 'SE 1,2 m · 10 s',
  horario: '08:30 – 19:30',
};

export const NEGOCIO = {
  nombre: 'Quila Surf Club',
  descriptor: 'Quiver Club & Escuela de Surf',
  ciudad: 'Playa de ejemplo, Brasil',
  direccion: 'Av. Ejemplo 123, playa de ejemplo (dirección de ejemplo)',
  telefono: '+00 00 0000 0000 (reemplazar)',
  email: 'hola@ejemplo.com.br (reemplazar)',
  // Número de WhatsApp en formato internacional, solo dígitos (reemplazar por el real).
  whatsapp: '5500000000000',
  precioTrajeDia: 15,
  precioBotinesDia: 10,
};

export const HORARIOS = ['09:30', '12:00', '16:00'];

// Pizarra del día (portada): lo que el equipo escribiría cada mañana en el pizarrón de la escuela.
// En la demo son datos fijos; con backend saldrían de un formulario del panel o de una API de olas.
export type NivelSurf = 'Principiante' | 'Intermedio' | 'Avanzado';
export const PIZARRA = {
  actualizada: '07:30',
  olas: { alturaM: 1.2, periodoS: 10, direccion: 'SE' },
  viento: { kmh: 12, direccion: 'NO', nota: 'Terral hasta las 11:00' },
  mareaAlta: { hora: '09:40', alturaM: 1.4 },
  mareaBaja: { hora: '15:55', alturaM: 0.3 },
  aguaC: 24,
  uv: 9,
  nota: 'Mañana limpia: la mejor ventana es hasta las 11:00. Después entra el viento del mar y la ola se desordena. Para aprender, la espuma frente a la escuela está perfecta.',
  recomendadas: { Principiante: 'softboard-8-0', Intermedio: 'mid-7-6', Avanzado: 'fish-5-10' } as Record<NivelSurf, string>,
  porque: {
    Principiante: 'Mucha flotación para tomar la espuma y pararte sin apuro.',
    Intermedio: 'Con olas de un metro rema fácil y te deja hacer tus primeras paredes.',
    Avanzado: 'Ola chica y blanda: un fish la aprovecha mejor que una shortboard.',
  } as Record<NivelSurf, string>,
};
