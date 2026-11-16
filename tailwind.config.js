/** @type {import('tailwindcss').Config} */
// Paleta Quila: camanchaca (niebla costera fría), tinta de mar profundo, copihue y sol.
// Contrastes medidos contra el fondo camanchaca (WCAG): tinta 12.6:1, roca 6.3:1,
// cochayuyo 8.3:1, aviso 5.3:1, ok 5.6:1. Copihue no se usa como texto sobre el fondo:
// solo como fondo de botón con texto espuma (4.8:1).
// Los nombres de token se mantienen (arena = fondo base) para no romper las clases existentes.
// Los valores viven en index.css como variables: cada tema de luz (día, atardecer, noche, neón)
// redefine la paleta entera (en noche y neón el fondo pasa a oscuro y el texto a claro).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: 'rgb(var(--c-arena) / <alpha-value>)', // día #E6ECE9
        'arena-profunda': 'rgb(var(--c-arena-profunda) / <alpha-value>)', // día #D3DDD8
        espuma: 'rgb(var(--c-espuma) / <alpha-value>)', // día #F7F9F7
        duna: 'rgb(var(--c-duna) / <alpha-value>)', // día #E3CFA6
        tinta: 'rgb(var(--c-tinta) / <alpha-value>)', // día #0F2A30
        cochayuyo: 'rgb(var(--c-cochayuyo) / <alpha-value>)', // día #1F4A3D
        copihue: 'rgb(var(--c-copihue) / <alpha-value>)', // día #C93A2F
        'copihue-oscuro': 'rgb(var(--c-copihue-oscuro) / <alpha-value>)', // día #A92B22
        sol: 'rgb(var(--c-sol) / <alpha-value>)', // día #F4B63F
        agua: 'rgb(var(--c-agua) / <alpha-value>)', // día #2F6F7E
        quila: 'rgb(var(--c-quila) / <alpha-value>)', // día #6F8F3A
        roca: 'rgb(var(--c-roca) / <alpha-value>)', // día #46575B
        linea: 'rgb(var(--c-linea) / <alpha-value>)', // día #BCC9C4
        ok: 'rgb(var(--c-ok) / <alpha-value>)', // día #24683F
        aviso: 'rgb(var(--c-aviso) / <alpha-value>)', // día #8A5200
        peligro: 'rgb(var(--c-peligro) / <alpha-value>)', // día #A82A2A
        whatsapp: 'rgb(var(--c-whatsapp) / <alpha-value>)', // día #1A7F4B
      },
      fontFamily: {
        display: ['Archivo', 'system-ui', 'sans-serif'],
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
