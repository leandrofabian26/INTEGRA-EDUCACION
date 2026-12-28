/*
  Las 15 palabras del juego de parejas. Cada una sale en dos cartas: 30 en total.
  Los colores vienen del Guaviare: ocre, selva, río, atardecer, flores y guacamayas.
*/
import {
  Ban, Camera, Ear, Eye, Flag, HandHeart, Handshake, HeartHandshake, Laugh, LifeBuoy, Megaphone, MessageCircleWarning, ShieldCheck, UserX, Zap, type LucideIcon,
} from "lucide-react";

export type Palabra = { id: string; icono: LucideIcon; color: string; texto: string; significado: string };

export const palabrasCiberacoso: Palabra[] = [
  { id: "ciberacoso", icono: MessageCircleWarning, color: "linear-gradient(165deg, #E0662F, #8E2A0F)", texto: "Ciberacoso", significado: "Molestar, humillar o amenazar a alguien una y otra vez por internet o por el celular." },
  { id: "respeto", icono: Handshake, color: "linear-gradient(165deg, #3DA35A, #0E5233)", texto: "Respeto", significado: "Tratar a los demás en internet igual de bien que en persona." },
  { id: "empatia", icono: HeartHandshake, color: "linear-gradient(165deg, #2A9FB0, #0A4C60)", texto: "Empatía", significado: "Ponerte en el lugar de la otra persona e imaginar cómo se siente." },
  { id: "bloquear", icono: Ban, color: "linear-gradient(165deg, #E8851C, #96400A)", texto: "Bloquear", significado: "Impedir que una cuenta te siga escribiendo o viendo lo que publicas." },
  { id: "reportar", icono: Flag, color: "linear-gradient(165deg, #E0508C, #93184F)", texto: "Reportar", significado: "Avisarle a la aplicación que alguien está haciendo daño." },
  { id: "testigo", icono: Eye, color: "linear-gradient(165deg, #4577E6, #1C379A)", texto: "Testigo", significado: "Quien ve el acoso. Puede ayudar si apoya a la persona y le cuenta a un adulto." },
  { id: "apoyo", icono: HandHeart, color: "linear-gradient(165deg, #8F55C8, #48207A)", texto: "Apoyo", significado: "Acompañar a quien la está pasando mal. Un mensaje amable ya ayuda." },
  { id: "burla", icono: Laugh, color: "linear-gradient(165deg, #E0662F, #8E2A0F)", texto: "Burla", significado: "Reírse de alguien para hacerlo sentir mal. Si le duele, no es un chiste." },
  { id: "amenaza", icono: Zap, color: "linear-gradient(165deg, #3DA35A, #0E5233)", texto: "Amenaza", significado: "Decirle a alguien que le harán daño. Cuéntaselo enseguida a un adulto." },
  { id: "rumor", icono: Ear, color: "linear-gradient(165deg, #2A9FB0, #0A4C60)", texto: "Rumor", significado: "Algo que se cuenta sin saber si es verdad. No lo reenvíes." },
  { id: "excluir", icono: UserX, color: "linear-gradient(165deg, #E8851C, #96400A)", texto: "Excluir", significado: "Dejar a alguien por fuera de un grupo a propósito para hacerlo sentir mal." },
  { id: "captura", icono: Camera, color: "linear-gradient(165deg, #E0508C, #93184F)", texto: "Captura", significado: "Foto de la pantalla. Guárdala como prueba antes de bloquear y muéstrala a un adulto." },
  { id: "confianza", icono: ShieldCheck, color: "linear-gradient(165deg, #4577E6, #1C379A)", texto: "Confianza", significado: "Lo que sientes con un adulto que te escucha y te ayuda sin juzgarte." },
  { id: "denunciar", icono: Megaphone, color: "linear-gradient(165deg, #8F55C8, #48207A)", texto: "Denunciar", significado: "Contar lo que pasó a quien puede actuar: el colegio, la familia o las autoridades." },
  { id: "ayuda", icono: LifeBuoy, color: "linear-gradient(165deg, #E0662F, #8E2A0F)", texto: "Ayuda", significado: "Nadie tiene que enfrentar el ciberacoso solo. Pedirla siempre está bien." },
];
