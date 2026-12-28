-- Quila Surf Club: tablas físicas, clases, reservas y accesos.
-- btree_gist permite combinar "misma tabla" (=) con "fechas que se cruzan" (&&) en una sola regla.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Cada tabla física del local. El catálogo (textos, fotos, precios) vive en src/data.ts, compartido con la web.
CREATE TABLE unidades (
  id        serial PRIMARY KEY,
  slug      text NOT NULL,
  unidad    text NOT NULL,
  codigo    text NOT NULL UNIQUE,
  UNIQUE (slug, unidad)
);

CREATE TABLE programas (
  slug  text PRIMARY KEY,
  cupo  int NOT NULL CHECK (cupo > 0)
);

CREATE TABLE reservas (
  codigo           text PRIMARY KEY,
  tipo             text NOT NULL CHECK (tipo IN ('arriendo', 'clase')),
  estado           text NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE', 'CONFIRMADA', 'ACTIVA', 'COMPLETADA', 'CANCELADA')),
  origen           text NOT NULL CHECK (origen IN ('web', 'mostrador', 'simulada')),
  solicitud        uuid,          -- la misma para todo un carrito; evita duplicar si el envío se repite
  creada_en        timestamptz NOT NULL DEFAULT now(),
  fecha_inicio     date NOT NULL,
  fecha_fin        date NOT NULL,
  nombre           text NOT NULL,
  email            text NOT NULL DEFAULT '',
  telefono         text NOT NULL DEFAULT '',
  pais             text NOT NULL DEFAULT '—',
  notas            text NOT NULL DEFAULT '',
  total            int  NOT NULL CHECK (total >= 0),   -- en reales
  -- arriendo
  unidad_id        int REFERENCES unidades (id),
  modo             text CHECK (modo IN ('medio', 'dias')),
  dias             int  CHECK (dias BETWEEN 1 AND 7),
  traje            boolean,
  botines          boolean,
  pago             text CHECK (pago IN ('efectivo', 'pix', 'tarjeta')),
  -- clase
  programa         text REFERENCES programas (slug),
  horario          text,
  participantes    int CHECK (participantes > 0),
  nivel            text,
  necesita_equipo  boolean,
  instructor       text,
  talla            text,

  CHECK (fecha_fin >= fecha_inicio),
  CHECK (tipo <> 'arriendo' OR (unidad_id IS NOT NULL AND modo IS NOT NULL AND dias IS NOT NULL)),
  CHECK (tipo <> 'clase' OR (programa IS NOT NULL AND horario IS NOT NULL AND participantes IS NOT NULL)),

  -- LA regla del negocio: la misma tabla física no puede tener dos arriendos vigentes con días en común.
  -- La hace cumplir PostgreSQL, así que vale aunque lleguen dos solicitudes en el mismo instante.
  CONSTRAINT sin_doble_arriendo EXCLUDE USING gist (
    unidad_id WITH =,
    daterange(fecha_inicio, fecha_fin, '[]') WITH &&
  ) WHERE (tipo = 'arriendo' AND estado IN ('PENDIENTE', 'CONFIRMADA', 'ACTIVA'))
);
-- Una tabla que todavía no vuelve (aunque esté atrasada) no se puede entregar a otra persona.
CREATE UNIQUE INDEX una_entrega_por_tabla ON reservas (unidad_id) WHERE tipo = 'arriendo' AND estado = 'ACTIVA';
CREATE INDEX reservas_por_solicitud ON reservas (solicitud) WHERE solicitud IS NOT NULL;
CREATE INDEX reservas_por_origen ON reservas (origen, creada_en);

-- Lugares tomados por bloque de clase. Lo mantiene el disparador de abajo; el CHECK impide pasarse del cupo.
CREATE TABLE bloques_clase (
  programa  text NOT NULL REFERENCES programas (slug),
  fecha     date NOT NULL,
  horario   text NOT NULL,
  cupo      int  NOT NULL,
  ocupados  int  NOT NULL DEFAULT 0,
  PRIMARY KEY (programa, fecha, horario),
  CONSTRAINT sin_sobrecupo CHECK (ocupados BETWEEN 0 AND cupo)
);

CREATE FUNCTION contar_cupos() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') AND OLD.tipo = 'clase' AND OLD.estado <> 'CANCELADA' THEN
    UPDATE bloques_clase SET ocupados = ocupados - OLD.participantes
      WHERE programa = OLD.programa AND fecha = OLD.fecha_inicio AND horario = OLD.horario;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.tipo = 'clase' AND NEW.estado <> 'CANCELADA' THEN
    INSERT INTO bloques_clase (programa, fecha, horario, cupo)
      SELECT slug, NEW.fecha_inicio, NEW.horario, cupo FROM programas WHERE slug = NEW.programa
      ON CONFLICT DO NOTHING;
    UPDATE bloques_clase SET ocupados = ocupados + NEW.participantes
      WHERE programa = NEW.programa AND fecha = NEW.fecha_inicio AND horario = NEW.horario;
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER contar_cupos AFTER INSERT OR UPDATE OR DELETE ON reservas FOR EACH ROW EXECUTE FUNCTION contar_cupos();

-- Quién puede entrar. La clave y el PIN se guardan como hash (scrypt), nunca en texto.
CREATE TABLE accesos (
  rol      text PRIMARY KEY CHECK (rol IN ('dueno', 'trabajador')),
  usuario  text NOT NULL DEFAULT '',
  hash     text NOT NULL
);
-- De la sesión se guarda solo el hash del token que va en la cookie.
CREATE TABLE sesiones (
  token_hash  text PRIMARY KEY,
  rol         text NOT NULL REFERENCES accesos (rol),
  expira      timestamptz NOT NULL
);

-- Para qué día se generaron los datos simulados (se rehacen al cambiar el día).
CREATE TABLE ajustes (
  clave  text PRIMARY KEY,
  valor  text NOT NULL
);
