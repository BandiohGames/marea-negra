import { Link } from 'react-router-dom';
import { btnPrimario, Etiqueta } from '../components/ui';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-24">
      <Etiqueta>Error 404</Etiqueta>
      <h1 className="font-display text-[2.375rem] font-extrabold leading-[1.06] tracking-[-0.03em] md:text-[3.5rem]">
        Esta ola no llegó.
      </h1>
      <p className="max-w-xl text-[1.0625rem] text-roca">
        La página que buscas no existe o cambió de lugar. Vuelve al inicio o revisa el quiver.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/" className={btnPrimario}>Ir al inicio</Link>
        <Link to="/tablas" className="inline-flex min-h-12 items-center border border-basalto px-6 font-semibold uppercase tracking-[0.06em] hover:bg-piedra">Ver tablas</Link>
      </div>
    </div>
  );
}
