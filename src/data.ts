// Datos de demostración. Precios y nombres son ilustrativos.
// Los nombres de instructores y las opiniones son ejemplos; reemplazar por datos reales antes de publicar.

export type Nivel = 'Principiante' | 'Intermedio' | 'Avanzado' | 'Todos';
export type Categoria = 'Softboard' | 'Mid-Length' | 'Fish' | 'Shortboard' | 'Longboard';

export interface Tabla {
  slug: string;
  nombre: string;
  categoria: Categoria;
  nivel: Nivel;
  largo: string;
  ancho: string;
  grosor: string;
  litros: number;
  quillas: string;
  olaIdeal: string;
  precioMedioDia: number;
  precioDia: number;
  stock: number;
  descripcion: string;
  sensacion: string;
  acento: string; // color de fondo del panel visual
  foto: string; // ruta en public/fotos; foto de ejemplo, no del modelo exacto
}

export const TABLAS: Tabla[] = [
  {
    slug: 'softboard-8-0',
    nombre: 'Softboard 8\'0"',
    categoria: 'Softboard',
    nivel: 'Principiante',
    largo: '8\'0"',
    ancho: '22 1/2"',
    grosor: '3 1/8"',
    litros: 88,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,5 m a 1,2 m · espuma y pared suave',
    precioMedioDia: 15000,
    precioDia: 18000,
    stock: 3,
    descripcion: 'La tabla más estable del quiver. Flota de sobra, pesa poco y perdona las caídas: ideal para tomar la primera ola de verdad.',
    sensacion: 'Se siente como sentarse en un sillón: remas rápido y te paras sin pelear con la tabla.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'softboard-6-6',
    nombre: 'Softboard 6\'6"',
    categoria: 'Softboard',
    nivel: 'Principiante',
    largo: '6\'6"',
    ancho: '21"',
    grosor: '2 7/8"',
    litros: 52,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,6 m a 1,5 m · pared suave y espuma',
    precioMedioDia: 14000,
    precioDia: 16000,
    stock: 2,
    descripcion: 'El paso siguiente al softboard grande. Más ágil para girar, todavía muy amable en olas chicas.',
    sensacion: 'Gira más rápido que el 8\'0" sin perder la sensación de flotar.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-colores.jpg',
  },
  {
    slug: 'mid-7-2',
    nombre: 'Mid-Length 7\'2"',
    categoria: 'Mid-Length',
    nivel: 'Intermedio',
    largo: '7\'2"',
    ancho: '21 1/4"',
    grosor: '2 3/4"',
    litros: 48.5,
    quillas: 'Thruster FCS II',
    olaIdeal: '0,8 m a 1,8 m · olas con forma y pared media',
    precioMedioDia: 15000,
    precioDia: 18000,
    stock: 1,
    descripcion: 'Un híbrido entre longboard y shortboard. Mucha velocidad en el traslado y control suficiente para olas con más pared.',
    sensacion: 'Remas con facilidad, bajas la pared con confianza y no te cuesta girar.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-rack.jpg',
  },
  {
    slug: 'fish-5-10',
    nombre: 'Fish 5\'10"',
    categoria: 'Fish',
    nivel: 'Intermedio',
    largo: '5\'10"',
    ancho: '20 1/4"',
    grosor: '2 1/2"',
    litros: 33.5,
    quillas: 'Twin fin',
    olaIdeal: '0,6 m a 1,5 m · olas blandas, mar cristalino',
    precioMedioDia: 16000,
    precioDia: 20000,
    stock: 1,
    descripcion: 'Corta, ancha y con dos quillas. Acelera en olas lentas y se siente suelta en cada curva.',
    sensacion: 'Un juguete de velocidad: cuando las olas son blandas, es la tabla que más te divierte.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-rack.jpg',
  },
  {
    slug: 'longboard-9-2',
    nombre: 'Longboard 9\'2"',
    categoria: 'Longboard',
    nivel: 'Principiante',
    largo: '9\'2"',
    ancho: '22 3/4"',
    grosor: '3 1/4"',
    litros: 75,
    quillas: 'Single fin',
    olaIdeal: '0,5 m a 1,2 m · olas largas y tranquilas',
    precioMedioDia: 14000,
    precioDia: 17000,
    stock: 2,
    descripcion: 'Para tomar olas largas con calma. Recorridos lentos, caminar por la tabla y disfrutar del paisaje.',
    sensacion: 'Silencio y espacio: la tabla avanza sola y tú decides cuándo cambiar de dirección.',
    acento: '#EBD5B2',
    foto: '/fotos/tabla-pared.jpg',
  },
  {
    slug: 'shortboard-6-0',
    nombre: 'Shortboard 6\'0"',
    categoria: 'Shortboard',
    nivel: 'Avanzado',
    largo: '6\'0"',
    ancho: '18 7/8"',
    grosor: '2 1/4"',
    litros: 30,
    quillas: 'Thruster FCS II',
    olaIdeal: '1,2 m a 2,5 m · pared con fuerza',
    precioMedioDia: 16000,
    precioDia: 20000,
    stock: 1,
    descripcion: 'Para quien ya controla la pared. Responde rápido y pide técnica: no es para aprender, es para afinar.',
    sensacion: 'Cada giro se nota. Si entras bien, la tabla te devuelve la energía de la ola.',
    acento: '#F3E3C6',
    foto: '/fotos/tabla-playa.jpg',
  },
];

export interface Programa {
  slug: string;
  nombre: string;
  nivel: Nivel;
  modalidad: 'Grupal' | 'Privada 1-a-1' | 'Clínica';
  duracionMin: number;
  maxAlumnos: number;
  precioClp: number;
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
    precioClp: 20000,
    resumen: 'Tu primera vez en el mar frío. Aprendes a leer la espuma, a remar y a ponerte de pie en la orilla.',
    temario: ['Cómo leer el mar y la corriente de retorno', 'Remada y posición sobre la tabla', 'Ponerse de pie en espuma', 'Seguridad y señas con el instructor'],
    incluye: ['Traje de neopreno 4/3 mm', 'Softboard', 'Leash', 'Seguro de la clase'],
  },
  {
    slug: 'transicion-a-la-pared',
    nombre: 'Transición a la Pared',
    nivel: 'Principiante',
    modalidad: 'Grupal',
    duracionMin: 90,
    maxAlumnos: 4,
    precioClp: 22000,
    resumen: 'Para quien ya se para. Se trabaja la pared, el giro de fondo y la entrada a la ola.',
    temario: ['Entrada a la ola (take-off)', 'Giro de fondo básico', 'Lectura de series y rompiente', 'Posición en el line-up'],
    incluye: ['Traje de neopreno 4/3 mm', 'Botines', 'Softboard o mid-length', 'Leash'],
  },
  {
    slug: 'clinica-intermedia',
    nombre: 'Clínica Intermedia',
    nivel: 'Intermedio',
    modalidad: 'Clínica',
    duracionMin: 120,
    maxAlumnos: 4,
    precioClp: 25000,
    resumen: 'Pulir técnica con revisión de video en la playa. Pensado para surfistas que surfean una o dos veces al mes.',
    temario: ['Revisión de video en la arena', 'Cambio de dirección y recortes', 'Elección de tabla según el reporte', 'Lectura de corrientes en Punta de Lobos'],
    incluye: ['Traje de neopreno 4/3 mm', 'Mid-length o fish', 'Leash', 'Seguro de la clase'],
  },
  {
    slug: 'coaching-privado',
    nombre: 'Coaching Privado 1-a-1',
    nivel: 'Todos',
    modalidad: 'Privada 1-a-1',
    duracionMin: 120,
    maxAlumnos: 1,
    precioClp: 55000,
    resumen: 'Un instructor solo para ti. Se adapta a tu nivel y a las condiciones del día.',
    temario: ['Diagnóstico inicial en el agua', 'Plan de la sesión según el mar', 'Correcciones en tiempo real', 'Resumen y próximos pasos'],
    incluye: ['Traje de neopreno 4/3 mm', 'Tabla según tu nivel', 'Leash', 'Seguro de la clase'],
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
    idiomas: 'Español, inglés',
    bio: 'Texto de ejemplo. Aquí va la historia real del instructor: dónde aprendió, qué olas conoce.',
  },
  {
    nombre: 'Instructor de ejemplo 2',
    rol: 'Instructora',
    anios: 6,
    especialidad: 'Principiantes y niños',
    idiomas: 'Español',
    bio: 'Texto de ejemplo. Describir el enfoque de enseñanza y la experiencia en agua fría.',
  },
];

export const TESTIMONIOS = [
  { autor: 'Nombre de ejemplo', origen: 'Providencia, Santiago', servicio: 'Bautismo en Espuma', texto: 'Texto de ejemplo: opinión de alumno para reemplazar con testimonios reales.' },
  { autor: 'Nombre de ejemplo', origen: 'Viña del Mar', servicio: 'Arriendo Mid-Length 7\'2"', texto: 'Texto de ejemplo: opinión de arrendatario para reemplazar con testimonios reales.' },
];

export const FAQ = [
  { cat: 'Arriendos', p: '¿Cómo funciona la reserva?', r: 'Eliges la tabla y las fechas, completas tus datos y envías la solicitud. Te entregamos un código. El pago se hace en el local antes de retirar la tabla.' },
  { cat: 'Arriendos', p: '¿Qué pasa si la tabla ya está reservada?', r: 'El sistema revisa el stock para las fechas que eliges. Si no hay unidades disponibles, te sugerimos otras fechas.' },
  { cat: 'Trajes', p: '¿Qué traje necesito?', r: 'Para agua fría recomendamos 4/3 mm con botines. Te ayudamos a elegir la talla con tu altura y peso.' },
  { cat: 'Clases', p: '¿Necesito saber nadar?', r: 'Recomendamos saber nadar. En el Bautismo en Espuma el instructor te acompaña todo el tiempo.' },
  { cat: 'Clima y mar', p: '¿Qué pasa si el mar está cerrado?', r: 'Si las condiciones no son seguras, reprogramamos tu clase o tu arriendo sin costo. El instructor decide ese día.' },
  { cat: 'Cancelaciones', p: '¿Puedo cancelar?', r: 'Cancelaciones con más de 48 horas: devolución completa. Entre 24 y 48 horas: 50 %. Menos de 24 horas: sin devolución, salvo cambio de fecha.' },
  { cat: 'Daños', p: '¿Qué pasa si se daña la tabla?', r: 'Pequeños golpes en el arriendo son normales. Daños graves o pérdida de quillas se cobran según la tabla de reparaciones que te entregamos al retirar.' },
];

export const CONDICIONES = {
  agua: '13 °C',
  traje: '4/3 mm recomendado',
  swell: 'SW 1,8 m · 14 s',
  horario: '08:30 – 19:30',
};

export const NEGOCIO = {
  nombre: 'Quila Surf Club',
  descriptor: 'Quiver Club & Escuela de Surf',
  ciudad: 'Pichilemu, Chile',
  direccion: 'Av. Costanera, sector La Puntilla (dirección de ejemplo)',
  telefono: '+56 9 XXXX XXXX (reemplazar)',
  email: 'hola@ejemplo.cl (reemplazar)',
  precioTrajeDia: 7000,
  precioBotinesDia: 3000,
};

export const HORARIOS = ['09:30', '12:00', '16:00'];
