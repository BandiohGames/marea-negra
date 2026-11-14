/** @type {import('tailwindcss').Config} */
// Paleta Quila: camanchaca (niebla costera fría), tinta de mar profundo, copihue y sol.
// Contrastes medidos contra el fondo camanchaca (WCAG): tinta 12.6:1, roca 6.3:1,
// cochayuyo 8.3:1, aviso 5.3:1, ok 5.6:1. Copihue no se usa como texto sobre el fondo:
// solo como fondo de botón con texto espuma (4.8:1).
// Los nombres de token se mantienen (arena = fondo base) para no romper las clases existentes.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: '#E6ECE9',
        'arena-profunda': '#D3DDD8',
        espuma: '#F7F9F7',
        duna: '#E3CFA6',
        tinta: '#0F2A30',
        cochayuyo: '#1F4A3D',
        copihue: '#C93A2F',
        'copihue-oscuro': '#A92B22',
        sol: '#F4B63F',
        agua: '#2F6F7E',
        quila: '#6F8F3A',
        roca: '#46575B',
        linea: '#BCC9C4',
        ok: '#24683F',
        aviso: '#8A5200',
        peligro: '#A82A2A',
        whatsapp: '#1A7F4B',
      },
      fontFamily: {
        display: ['Archivo', 'system-ui', 'sans-serif'],
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
