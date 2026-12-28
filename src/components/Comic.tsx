import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import type { PaginaComic } from "@/content/comics";

const boton = "btn-secundario disabled:opacity-40";

/*
  Lector de cómics. Muestra las páginas como imágenes: pesa mucho menos que un
  lector de PDF y se ve igual en todos los equipos. Solo descarga la página que
  se está leyendo y la siguiente.
*/
export default function Comic({ titulo, paginas }: { titulo: string; paginas: PaginaComic[] }) {
  const [n, setN] = useState(0);
  const grande = useRef<HTMLDialogElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const pagina = paginas[n];

  useEffect(() => { if (paginas[n + 1]) new Image().src = paginas[n + 1].imagen; }, [n, paginas]);
  useEffect(() => { hoja.current?.scrollTo({ top: 0 }); }, [n]);

  const ir = (paso: -1 | 1) => setN((i) => Math.max(0, Math.min(paginas.length - 1, i + paso)));
  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") ir(-1);
    if (e.key === "ArrowRight") ir(1);
  };

  const imagen = (clase: string) => (
    <img key={pagina.imagen} src={pagina.imagen} alt={`Página ${n + 1} del cómic. ${pagina.texto}`} width={pagina.ancho} height={pagina.alto} decoding="async" className={clase} />
  );
  const controles = (
    <div className="flex items-center justify-center gap-3">
      <button type="button" className={boton} onClick={() => ir(-1)} disabled={n === 0}><ArrowLeft className="h-5 w-5" aria-hidden="true" /> <span className="max-sm:sr-only">Anterior</span></button>
      <p role="status" className="font-bold whitespace-nowrap">Página {n + 1} de {paginas.length}</p>
      <button type="button" className={boton} onClick={() => ir(1)} disabled={n === paginas.length - 1}><span className="max-sm:sr-only">Siguiente</span> <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
    </div>
  );

  return (
    <div onKeyDown={tecla}>
      <button type="button" className="block mx-auto mb-3 rounded-2xl overflow-hidden bg-white" onClick={() => grande.current?.showModal()} aria-label="Ver el cómic en grande">
        {imagen("block h-auto w-auto max-w-full max-h-[80vh]")}
      </button>
      {controles}
      <p className="mt-3 mx-auto text-center">
        <button type="button" className={boton} onClick={() => grande.current?.showModal()}><Maximize2 className="h-5 w-5" aria-hidden="true" /> Ver en grande</button>
      </p>

      <dialog ref={grande} aria-label={titulo} className="m-0 h-dvh w-screen max-h-none max-w-none bg-[#0f1a4d] p-0 text-foreground">
        <div className="flex h-full flex-col">
          <div ref={hoja} className="flex-1 overflow-auto p-2">{imagen("mx-auto block h-auto w-full max-w-[calc((100dvh-6rem)*16/9)] max-sm:w-[900px] max-sm:max-w-none")}</div>
          <div className="flex flex-wrap items-center justify-center gap-3 bg-white p-2">
            {controles}
            <button type="button" className={boton} onClick={() => grande.current?.close()}><X className="h-5 w-5" aria-hidden="true" /> Cerrar</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
