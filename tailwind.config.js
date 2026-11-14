/** @type {import('tailwindcss').Config} */
// Paleta Quila: verano chileno. Contrastes medidos contra el fondo arena (WCAG):
// tinta 15:1, roca 6.4:1, aviso 5.4:1. Copihue solo con texto espuma (4.7:1).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: '#F6EAD7',
        'arena-profunda': '#EBD5B2',
        espuma: '#FCF5E9',
        tinta: '#1B1A18',
        cochayuyo: '#1F4A3D',
        copihue: '#C93A2F',
        'copihue-oscuro': '#A92B22',
        sol: '#F4B63F',
        agua: '#2F6F7E',
        roca: '#5B5249',
        linea: '#DCC6A4',
        ok: '#2E7D4F',
        aviso: '#8A5200',
        peligro: '#A82A2A',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
