import { WifiOff } from "lucide-react";
import { useConexion } from "@/hooks/useConexion";

/* Video de YouTube dentro de la página, en el modo que no deja cookies hasta darle play. */
export default function Video({ id, titulo }: { id: string; titulo: string }) {
  const enLinea = useConexion();

  if (!enLinea) {
    return (
      <div className="rounded-2xl aspect-video max-h-64 w-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-navega-solClaro text-navega-sol">
        <WifiOff className="h-12 w-12" aria-hidden="true" />
        <p className="font-bold">Para ver el video necesitas internet. Puedes seguir leyendo y jugar sin él.</p>
      </div>
    );
  }

  return (
    <>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&hl=es`}
        title={`Video: ${titulo}`}
        className="w-full aspect-video rounded-2xl bg-black"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <p className="mt-3">¿No se ve? <a href={`https://youtu.be/${id}`} target="_blank" rel="noreferrer">Ábrelo en YouTube</a></p>
    </>
  );
}
