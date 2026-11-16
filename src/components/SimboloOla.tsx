// El símbolo de las Olas (el saldo de la cuenta): una ola que rompe dentro de un anillo, como un
// sello. Recreado en vector desde la imagen de referencia de Esteban (anillo con dos círculos
// exactos; la ola trazada de su contorno). Un solo color: toma el del texto (currentColor).
const ANILLO = 'M0.00 50a50.00 50.00 0 1 0 100.00 0a50.00 50.00 0 1 0 -100.00 0ZM7.44 50a42.56 42.56 0 1 0 85.12 0a42.56 42.56 0 1 0 -85.12 0Z';
const OLA = 'M74.74 29.93 L72.56 28.58 L70.51 27.64 L66.15 26.35 L64.23 26.03 L60.77 25.77 L55.51 26.26 L50.64 27.38 L44.36 29.74 L38.59 32.79 L32.69 36.82 L26.92 41.79 L23.74 45.13 L21.32 48.08 L18.98 51.28 L16.77 54.87 L13.67 61.28 L13.43 62.05 L13.40 62.95 L14.10 64.87 L15.95 68.46 L18.72 72.56 L21.07 75.38 L24.10 78.33 L27.44 80.97 L31.15 83.31 L34.87 85.11 L38.33 86.38 L41.67 87.28 L45.38 87.94 L48.85 88.21 L52.95 88.12 L56.92 87.61 L60.38 86.84 L63.59 85.81 L66.92 84.39 L70.51 82.47 L74.10 80.01 L76.92 77.62 L79.72 74.74 L82.64 71.03 L83.39 69.88 L83.53 69.25 L83.06 69.21 L79.62 70.45 L77.05 71.09 L74.36 71.48 L71.28 71.63 L68.33 71.40 L65.51 70.88 L62.95 70.13 L60.26 69.06 L57.44 67.44 L55.64 66.12 L53.37 63.97 L51.82 62.05 L50.56 60.00 L49.49 57.44 L48.92 55.13 L48.72 52.56 L49.01 49.87 L49.68 47.56 L50.79 45.26 L52.27 43.21 L54.10 41.43 L55.90 40.21 L57.95 39.30 L60.51 38.75 L63.46 38.95 L64.87 39.43 L65.41 39.91 L65.25 40.24 L63.46 41.16 L62.15 42.32 L61.17 43.85 L60.72 45.51 L60.78 47.31 L61.37 48.97 L62.37 50.36 L63.85 51.61 L65.38 52.40 L67.56 53.02 L71.41 53.16 L73.46 52.82 L75.13 52.28 L76.92 51.38 L78.32 50.38 L79.48 49.22 L80.32 48.08 L81.42 45.77 L81.89 43.46 L81.75 40.26 L80.96 37.56 L79.39 34.62 L77.53 32.31Z';

export function SimboloOla({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <path fill="currentColor" fillRule="evenodd" d={ANILLO + OLA} />
    </svg>
  );
}
