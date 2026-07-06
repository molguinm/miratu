# Miratú — asistente para vivir Santiago

Web app que recomienda lugares para conocer y visitar en Santiago de Chile y sus alrededores: espacios de arte, música, patrimonio, oficios, deporte, gastronomía y naturaleza.

## Qué incluye

- **Explorador con filtros**: por temática (categorías), comuna, búsqueda por texto, orden por rating o por cercanía (usando la ubicación del navegador).
- **Fichas de lugares**: nombre, descripción, link a Waze, teléfono/email, sitio web, Instagram, horario, precio referencial, calificación con su fuente, imagen de referencia y un tip útil.
- **Chat con IA (Claude)**: el asistente "Miratú" conversa en español y recomienda lugares de la base curada según lo que busques (comuna, presupuesto, con niños, cercanía, etc.).
- **Base de datos curada** en `data/places.json`, investigada desde fuentes públicas (sitios oficiales, prensa, guías). Cada lugar guarda sus fuentes.

## Cómo correrlo

```bash
npm install
cp .env.example .env.local   # y pega tu ANTHROPIC_API_KEY
npm run dev
```

Abre http://localhost:3000. Sin `ANTHROPIC_API_KEY` el explorador funciona igual; solo el chat requiere la key.

## Estructura

| Ruta | Qué es |
|---|---|
| `data/places.json` | Base de lugares (la fuente de verdad) |
| `lib/types.ts` | Esquema de un lugar |
| `app/api/chat/route.ts` | Endpoint del chat (Claude API, streaming) |
| `components/Explorer.tsx` | Catálogo con filtros |
| `components/Chat.tsx` | Widget de chat |
| `docs/ACTUALIZACION.md` | Playbook de la actualización semanal |

## Actualización semanal de la base

La base crece con investigaciones periódicas. El proceso está documentado en [`docs/ACTUALIZACION.md`](docs/ACTUALIZACION.md): pídele a Claude "actualiza la base de lugares" y seguirá ese playbook (investigar fuentes, verificar que los lugares sigan abiertos, agregar fichas nuevas sin duplicar).

## Futuro

- Google Places API para ratings/fotos/teléfonos en vivo (el esquema ya reserva `rating`, `images`, `phone`; ver `.env.example`).
- Más ciudades (la estructura por `comuna`/coordenadas lo permite).
