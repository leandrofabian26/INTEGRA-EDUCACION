export default function MensajeError({ texto }: { texto: string }) {
  if (!texto) return null;
  return <p role="alert" className="rounded-lg border-2 border-destructive bg-red-50 text-destructive font-bold px-4 py-3">{texto}</p>;
}
