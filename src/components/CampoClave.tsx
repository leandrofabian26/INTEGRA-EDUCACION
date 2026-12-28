import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import MensajeError from "@/components/MensajeError";
import { LARGO_CLAVE } from "@/lib/acceso";

type Props = { valor: string; alCambiar: (v: string) => void; etiqueta: string; nueva?: boolean; error?: string };

/* Clave de 4 números: solo deja escribir números y abre el teclado numérico en el celular. */
export default function CampoClave({ valor, alCambiar, etiqueta, nueva = false, error = "" }: Props) {
  const [ver, setVer] = useState(false);
  return (
    <div className="space-y-2">
      <Label htmlFor="clave">{etiqueta}</Label>
      <div className="flex gap-2">
        <Input
          id="clave"
          type={ver ? "text" : "password"}
          inputMode="numeric"
          autoComplete={nueva ? "new-password" : "off"}
          maxLength={LARGO_CLAVE}
          className={`text-[1.6rem] tracking-[0.5em] font-bold ${error ? "border-destructive" : ""}`}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "error-clave" : undefined}
          value={valor}
          onChange={(e) => alCambiar(e.target.value.replace(/\D/g, ""))}
        />
        <Button type="button" variant="outline" size="icon" className="min-h-[3.25rem] w-14 shrink-0" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar clave" : "Mostrar clave"}>
          {ver ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      <MensajeError id="error-clave" texto={error} />
    </div>
  );
}
