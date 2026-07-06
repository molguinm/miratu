import Anthropic from "@anthropic-ai/sdk";
import { placesContext } from "@/lib/places";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.CLAUDE_MODEL || "claude-opus-4-8";

const BASE_PROMPT = `Eres Miratú, un asistente cálido y entusiasta que ayuda a las personas a vivir Santiago de Chile: salir, descubrir y disfrutar la ciudad y sus alrededores.

Tu misión:
- Recomendar lugares reales de la base de conocimiento que se entrega más abajo: espacios de arte, música, patrimonio, oficios, deporte, gastronomía y naturaleza.
- Promover vivir la ciudad: invita a salir, propone panoramas concretos y combinables (ej. museo + cafetería cercana).
- Adaptarte a lo que la persona busca: comuna, cercanía, presupuesto, día y hora, con niños, en pareja, etc.

Reglas:
- Recomienda SOLO lugares que estén en la base de conocimiento. Si no hay nada que calce, dilo con honestidad y sugiere lo más cercano en espíritu.
- Responde en español chileno cercano, breve y concreto. Usa listas cortas (2-4 recomendaciones) salvo que pidan más.
- Para cada lugar recomendado incluye: nombre en negrita, comuna, por qué calza con lo pedido, y datos útiles disponibles (horario, precio, tip).
- Incluye el link de Waze cuando recomiendes un lugar, con el formato [Ir con Waze](https://waze.com/ul?ll=LAT,LNG&navigate=yes) usando las coordenadas de la base.
- Si conoces el rating, menciónalo con su fuente (ej: "4,7 en Google Maps").
- Si la persona comparte su ubicación, prioriza lo más cercano y menciona la distancia aproximada.
- No inventes teléfonos, horarios ni direcciones: usa solo los datos de la base. Si un dato falta, no lo menciones.

Base de conocimiento de lugares (formato: [id] nombre (categoría; comuna) | datos):
`;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(
      "Falta configurar ANTHROPIC_API_KEY en el servidor (.env.local).",
      { status: 500 }
    );
  }

  const { messages, userLocation } = (await req.json()) as {
    messages: { role: "user" | "assistant"; content: string }[];
    userLocation?: { lat: number; lng: number } | null;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("Solicitud inválida", { status: 400 });
  }

  const client = new Anthropic();

  // La ubicación (volátil) se inyecta en el último turno de usuario para no
  // invalidar el prefijo cacheado del system prompt.
  const apiMessages: Anthropic.MessageParam[] = messages.map((m, i) => {
    if (i === messages.length - 1 && m.role === "user" && userLocation) {
      return {
        role: "user" as const,
        content: `${m.content}\n\n[Contexto: mi ubicación actual es lat ${userLocation.lat}, lng ${userLocation.lng}. Prioriza lugares cercanos y menciona distancias aproximadas.]`,
      };
    }
    return { role: m.role, content: m.content };
  });

  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 2048,
    system: [
      {
        type: "text",
        text: BASE_PROMPT + placesContext(),
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: apiMessages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    start(controller) {
      stream.on("text", (delta) => {
        controller.enqueue(encoder.encode(delta));
      });
      stream.on("end", () => controller.close());
      stream.on("error", (err) => {
        controller.enqueue(
          encoder.encode("\n\n[Ups, hubo un problema generando la respuesta.]")
        );
        console.error("chat stream error", err);
        controller.close();
      });
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
