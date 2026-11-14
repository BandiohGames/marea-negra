/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: '#F5F2EB',
        piedra: '#EAE5D9',
        espuma: '#FAF8F5',
        basalto: '#111618',
        kelp: '#1B352E',
        cobre: '#C85A32',
        roca: '#4A5458',
        linea: '#D8D2C5',
        ok: '#1F6E4A',
        aviso: '#B86B14',
        peligro: '#A82A2A',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
