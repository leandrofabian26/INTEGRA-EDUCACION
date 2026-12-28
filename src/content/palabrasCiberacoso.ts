/* Las 25 palabras del juego de parejas. Cada una sale en dos cartas: 50 en total. */
import {
  Angry, Ban, Camera, Ear, Eye, Flag, Flame, Hand, HandHeart, Handshake, HeartHandshake, HeartPulse, Laugh, LifeBuoy, Lock, Megaphone, MessageCircleWarning, ShieldCheck, Smile, Undo2, UserX, Users, VenetianMask, VolumeX, Zap, type LucideIcon,
} from "lucide-react";

export type Palabra = { id: string; icono: LucideIcon; color: string; texto: string; significado: string };

export const palabrasCiberacoso: Palabra[] = [
  { id: "ciberacoso", icono: MessageCircleWarning, color: "#C2185B", texto: "Ciberacoso", significado: "Molestar, humillar o amenazar a alguien una y otra vez por internet o por el celular." },
  { id: "respeto", icono: Handshake, color: "#6A35E8", texto: "Respeto", significado: "Tratar a los demás en internet igual de bien que en persona." },
  { id: "empatia", icono: HeartHandshake, color: "#0B6E8F", texto: "Empatía", significado: "Ponerte en el lugar de la otra persona e imaginar cómo se siente." },
  { id: "bloquear", icono: Ban, color: "#B24300", texto: "Bloquear", significado: "Impedir que una cuenta te siga escribiendo o viendo lo que publicas." },
  { id: "reportar", icono: Flag, color: "#0B6B4F", texto: "Reportar", significado: "Avisarle a la aplicación que alguien está haciendo daño." },
  { id: "testigo", icono: Eye, color: "#2F49E6", texto: "Testigo", significado: "Quien ve el acoso. Puede ayudar si apoya a la persona y le cuenta a un adulto." },
  { id: "apoyo", icono: HandHeart, color: "#C2185B", texto: "Apoyo", significado: "Acompañar a quien la está pasando mal. Un mensaje amable ya ayuda." },
  { id: "burla", icono: Laugh, color: "#6A35E8", texto: "Burla", significado: "Reírse de alguien para hacerlo sentir mal. Si le duele, no es un chiste." },
  { id: "insulto", icono: Angry, color: "#0B6E8F", texto: "Insulto", significado: "Palabra que se usa para herir. No hay que responder con otra." },
  { id: "amenaza", icono: Zap, color: "#B24300", texto: "Amenaza", significado: "Decirle a alguien que le harán daño. Cuéntaselo enseguida a un adulto." },
  { id: "rumor", icono: Ear, color: "#0B6B4F", texto: "Rumor", significado: "Algo que se cuenta sin saber si es verdad. No lo reenvíes." },
  { id: "excluir", icono: UserX, color: "#2F49E6", texto: "Excluir", significado: "Dejar a alguien por fuera de un grupo a propósito para hacerlo sentir mal." },
  { id: "anonimo", icono: VenetianMask, color: "#C2185B", texto: "Anónimo", significado: "Quien esconde su nombre. Aunque se esconda, es responsable de lo que hace." },
  { id: "captura", icono: Camera, color: "#6A35E8", texto: "Captura", significado: "Foto de la pantalla. Guárdala como prueba antes de bloquear y muéstrala a un adulto." },
  { id: "privacidad", icono: Lock, color: "#0B6E8F", texto: "Privacidad", significado: "Decidir qué cuentas de ti y quién puede verlo." },
  { id: "confianza", icono: ShieldCheck, color: "#B24300", texto: "Confianza", significado: "Lo que sientes con un adulto que te escucha y te ayuda sin juzgarte." },
  { id: "amistad", icono: Smile, color: "#0B6B4F", texto: "Amistad", significado: "Una relación en la que se cuidan. Un amigo no te presiona ni te humilla." },
  { id: "denunciar", icono: Megaphone, color: "#2F49E6", texto: "Denunciar", significado: "Contar lo que pasó a quien puede actuar: el colegio, la familia o las autoridades." },
  { id: "silencio", icono: VolumeX, color: "#C2185B", texto: "Silencio", significado: "Callar deja que el acoso siga. Hablar es el primer paso para pararlo." },
  { id: "valentia", icono: Flame, color: "#6A35E8", texto: "Valentía", significado: "Pedir ayuda aunque te dé miedo o pena." },
  { id: "disculpa", icono: Undo2, color: "#0B6E8F", texto: "Disculpa", significado: "Reconocer que hiciste daño, borrar lo que publicaste y no repetirlo." },
  { id: "limites", icono: Hand, color: "#B24300", texto: "Límites", significado: "Decir claramente «no» o «para» cuando algo te incomoda." },
  { id: "cuidado", icono: HeartPulse, color: "#0B6B4F", texto: "Cuidado", significado: "Pensar antes de publicar: ¿esto podría herir a alguien?" },
  { id: "grupo", icono: Users, color: "#2F49E6", texto: "Grupo", significado: "Si en un chat se burlan de alguien, puedes no seguir la burla, salirte y avisar." },
  { id: "ayuda", icono: LifeBuoy, color: "#C2185B", texto: "Ayuda", significado: "Nadie tiene que enfrentar el ciberacoso solo. Pedirla siempre está bien." },
];
