// Todo texto que se muestra, venga de la web o del servidor, existe en portugués y en inglés.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { PT } from '../../src/i18n/pt.ts';
import { EN } from '../../src/i18n/en.ts';

const leer = (dir: string) => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, 'utf8')).join('\n');
const buscar = (texto: string, patron: RegExp) => [...texto.matchAll(patron)].map((m) => m[1]);

it('no falta ninguna traducción', () => {
  const web = leer('src');
  const servidor = ['reservas', 'app'].map((f) => readFileSync(`server/${f}.ts`, 'utf8')).join('\n');
  const usados = new Set([
    ...buscar(web, /\bt\('([^'\\]+)'\)/g),
    ...buscar(web, /(?:SIN_CONEXION =|setError\(|: ErrorApi \? e\.message :|e\.message :) ?'([^'\\]{4,})'/g),
    // En el servidor, toda frase que termina en punto es un mensaje para la persona
    ...buscar(servidor, /'([A-ZÁÉÍÓÚÑ][^'\\\n]{8,}\.)'/g),
    ...['PIN incorrecto', 'No encontramos esa reserva'],
  ]);
  expect(usados.size).toBeGreaterThan(300);
  for (const [idioma, dic] of Object.entries({ PT, EN })) expect([...usados].filter((x) => !(x in dic)), idioma).toEqual([]);
});
