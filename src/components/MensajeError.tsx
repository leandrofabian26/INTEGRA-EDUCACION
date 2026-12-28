export default function MensajeError({ texto, id }: { texto: string; id?: string }) {
  if (!texto) return null;
  return <p id={id} role="alert" className="rounded-2xl border-2 border-destructive bg-red-50 text-destructive font-bold px-4 py-3">{texto}</p>;
}
