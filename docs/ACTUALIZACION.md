# Playbook — Actualización semanal de la base de lugares

Este documento define cómo crecer y mantener `data/places.json`. Está pensado para que un asistente (Claude) lo ejecute cuando el dueño del proyecto pida **"actualiza la base de lugares"**.

## Objetivo

Que la base crezca cada semana con lugares nuevos, verificados y bien documentados, y que los datos existentes se mantengan al día.

## Proceso

### 1. Cargar el estado actual
- Leer `data/places.json` y anotar los `id` existentes para no duplicar.
- Revisar el balance por categoría (`arte`, `musica`, `patrimonio`, `oficios`, `deporte`, `culinario`, `naturaleza`) y por comuna: priorizar las categorías/comunas con menos cobertura.

### 2. Investigar (búsqueda web profunda)
Buscar lugares nuevos en fuentes como:
- Prensa y agenda cultural: Finde de La Tercera, Emol, Santiago Secreto, Timeout (si cubre Santiago), Chile Cultura (chilecultura.gob.cl).
- Fuentes oficiales: sitios de municipalidades, Servicio Nacional del Patrimonio, Sernatur, sitios oficiales de cada lugar.
- Guías y comunidades: blogs de panoramas, Wikipedia/Wikimedia (también para imágenes con licencia libre).
- Novedades: aperturas recientes, restauraciones, nuevas salas, ferias que se consolidaron.

Lanzar búsquedas en paralelo por categoría (subagentes si están disponibles) apuntando a **8–15 lugares nuevos por semana** en total.

### 3. Verificar cada lugar nuevo
Para cada candidato, confirmar en al menos una fuente reciente:
- Que está **abierto y operativo** (ojo con cierres permanentes post-pandemia).
- Dirección y **coordenadas** (críticas: generan el link de Waze).
- Datos de contacto públicos (teléfono, email) desde el sitio oficial.
- Calificación real citable (Google Maps, TripAdvisor) con su fuente.
- 1–2 URLs de imagen de referencia, preferir Wikimedia Commons (`upload.wikimedia.org`) o el sitio oficial, verificando que respondan.

### 4. Agregar al JSON
Cada lugar sigue el esquema de `lib/types.ts` (interface `Place`). Reglas:
- `id`: slug kebab-case único.
- `category`: una de las 7 categorías; `themes`: tags libres en español. Los lugares fuera de Santiago llevan el tag `"alrededores"`.
- `description`: 2–3 frases cálidas que inviten a vivir la ciudad (no copiar texto de otros sitios).
- `rating`: `{value, source, url}` solo si se encontró una calificación real.
- `sources`: URLs consultadas (obligatorio).
- `addedAt`: fecha ISO de incorporación (ej: `"2026-07-06"`).
- No inventar datos: campo sin dato = `null`.

### 5. Mantener lo existente
Cada semana, muestrear ~10 lugares antiguos y verificar que sigan abiertos y que horarios/precios no hayan cambiado de forma evidente. Marcar cierres eliminando la entrada (y anotándolo en el mensaje del commit).

### 6. Validar y publicar
```bash
node -e "const d=require('./data/places.json'); const ids=new Set(); for(const p of d){ if(!p.id||!p.name||!p.lat||!p.lng) throw new Error('campos faltantes: '+p.id); if(ids.has(p.id)) throw new Error('id duplicado: '+p.id); ids.add(p.id);} console.log(d.length + ' lugares OK')"
npm run build
```
Commit con mensaje tipo `data: +N lugares (categorías X, Y) — actualización semanal AAAA-MM-DD` y push.

## Automatización futura

Si se quiere automatizar de verdad (sin pedirlo manualmente), las opciones son:
- Una **rutina programada** en una sesión de Claude (cron semanal) que ejecute este playbook.
- Un **GitHub Action** semanal con la API de Anthropic (requiere `ANTHROPIC_API_KEY` como secret) que abra un PR con los cambios.
