import { useId, useState, type ReactNode } from 'react';

// Pregunta desplegable. El "+" se dibuja con dos barras centradas (no con un carácter, que trae el
// espacio de la fuente y queda corrido dentro del círculo). Al abrir, la barra vertical gira y se
// esconde: queda un "−". La respuesta se despliega con altura animada (grid 0fr → 1fr), al abrir y
// al cerrar; cerrada queda inerte para que el teclado no entre a sus enlaces.
export function Pregunta({ pregunta, children, className = '' }: { pregunta: ReactNode; children: ReactNode; className?: string }) {
  const [abierta, setAbierta] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <h3>
        <button
          type="button"
          aria-expanded={abierta}
          aria-controls={id}
          onClick={() => setAbierta(!abierta)}
          className="group flex min-h-14 w-full items-center justify-between gap-4 py-2 text-left text-[1.0625rem] font-bold"
        >
          <span>{pregunta}</span>
          <span
            aria-hidden="true"
            className={`relative h-8 w-8 shrink-0 rounded-full border border-tinta transition-[background-color,transform] duration-300 group-hover:bg-tinta/5 ${abierta ? 'rotate-180 bg-tinta/5' : ''}`}
          >
            <span className="absolute left-1/2 top-1/2 h-[2px] w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
            <span
              className={`absolute left-1/2 top-1/2 h-3.5 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-current transition-transform duration-300 ${abierta ? 'scale-y-0' : 'scale-y-100'}`}
            />
          </span>
        </button>
      </h3>
      <div
        id={id}
        role="region"
        inert={!abierta}
        className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.33,1,0.68,1)] ${abierta ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className={`pb-4 pt-1 text-roca transition-[opacity,transform] duration-300 ${abierta ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'}`}>{children}</div>
        </div>
      </div>
    </div>
  );
}
