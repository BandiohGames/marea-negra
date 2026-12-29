-- En qué estado volvió cada tabla física. «reparar» la bloquea: no se arrienda ni se entrega hasta marcarla reparada.
ALTER TABLE unidades ADD COLUMN estado text NOT NULL DEFAULT 'bien' CHECK (estado IN ('bien', 'leve', 'reparar'));
