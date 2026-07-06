import type { Place } from "./types";
import placesData from "@/data/places.json";

export function getPlaces(): Place[] {
  return placesData as Place[];
}

// Contexto compacto de la base de lugares para el system prompt del chat.
// Se mantiene estable (sin timestamps) para aprovechar el prompt caching.
export function placesContext(): string {
  const places = getPlaces();
  return places
    .map((p) => {
      const parts = [
        `- [${p.id}] ${p.name} (${p.category}; ${p.comuna})`,
        p.themes?.length ? `temas: ${p.themes.join(", ")}` : null,
        p.description,
        p.address ? `dirección: ${p.address}` : null,
        p.rating ? `rating: ${p.rating.value} (${p.rating.source})` : null,
        p.priceLevel ? `precio: ${p.priceLevel}` : null,
        p.hours ? `horario: ${p.hours}` : null,
        p.phone ? `fono: ${p.phone}` : null,
        p.website ? `web: ${p.website}` : null,
        p.tips ? `tip: ${p.tips}` : null,
      ].filter(Boolean);
      return parts.join(" | ");
    })
    .join("\n");
}
