"use client";

import { useMemo, useState } from "react";
import type { Category, Place } from "@/lib/types";
import { CATEGORY_EMOJI, CATEGORY_LABELS } from "@/lib/types";
import { distanceKm } from "@/lib/geo";
import PlaceCard from "./PlaceCard";
import Chat from "./Chat";

type SortMode = "nombre" | "cercania" | "rating";

export default function Explorer({ places }: { places: Place[] }) {
  const [category, setCategory] = useState<Category | "todas">("todas");
  const [comuna, setComuna] = useState<string>("todas");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("nombre");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const comunas = useMemo(
    () => Array.from(new Set(places.map((p) => p.comuna))).sort(),
    [places]
  );

  const categories = useMemo(
    () =>
      (Object.keys(CATEGORY_LABELS) as Category[]).filter((c) =>
        places.some((p) => p.category === c)
      ),
    [places]
  );

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocError("Tu navegador no soporta geolocalización.");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSort("cercania");
        setLocating(false);
      },
      () => {
        setLocError("No pudimos obtener tu ubicación.");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = places.filter((p) => {
      if (category !== "todas" && p.category !== category) return false;
      if (comuna !== "todas" && p.comuna !== comuna) return false;
      if (q) {
        const hay = [p.name, p.description, p.comuna, ...(p.themes || [])]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const withDist = list.map((p) => ({
      place: p,
      dist: location ? distanceKm(location.lat, location.lng, p.lat, p.lng) : null,
    }));

    withDist.sort((a, b) => {
      if (sort === "cercania" && a.dist !== null && b.dist !== null)
        return a.dist - b.dist;
      if (sort === "rating")
        return (b.place.rating?.value ?? 0) - (a.place.rating?.value ?? 0);
      return a.place.name.localeCompare(b.place.name, "es");
    });

    return withDist;
  }, [places, category, comuna, query, sort, location]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16">
      {/* Filtros */}
      <div className="sans sticky top-0 z-10 -mx-4 space-y-3 bg-[#faf7f2]/95 px-4 py-4 backdrop-blur">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory("todas")}
            className={`rounded-full px-4 py-1.5 text-sm ${
              category === "todas"
                ? "bg-stone-800 text-white"
                : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            Todo
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-1.5 text-sm ${
                category === c
                  ? "bg-stone-800 text-white"
                  : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {CATEGORY_EMOJI[c]} {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, tema…"
            className="w-full max-w-xs rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm outline-none focus:border-orange-500"
          />
          <select
            value={comuna}
            onChange={(e) => setComuna(e.target.value)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            <option value="todas">Todas las comunas</option>
            {comunas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
          >
            <option value="nombre">Orden: A–Z</option>
            <option value="rating">Orden: mejor rating</option>
            <option value="cercania" disabled={!location}>
              Orden: más cerca
            </option>
          </select>
          <button
            onClick={requestLocation}
            disabled={locating}
            className="rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-sm text-sky-800 hover:bg-sky-100 disabled:opacity-50"
          >
            {locating
              ? "Ubicando…"
              : location
                ? "📍 Ubicación activa"
                : "📍 Usar mi ubicación"}
          </button>
          <span className="text-xs text-stone-500">
            {filtered.length} {filtered.length === 1 ? "lugar" : "lugares"}
          </span>
        </div>
        {locError && <p className="text-xs text-red-600">{locError}</p>}
      </div>

      {/* Grilla */}
      {filtered.length === 0 ? (
        <p className="py-16 text-center text-stone-500">
          Nada por aquí todavía… prueba con otros filtros, o pregúntale al
          asistente.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map(({ place, dist }) => (
            <PlaceCard key={place.id} place={place} distanceKm={dist} />
          ))}
        </div>
      )}

      {/* Chat flotante */}
      <button
        onClick={() => setChatOpen((v) => !v)}
        className="sans fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-orange-700 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-orange-800"
      >
        {chatOpen ? "Cerrar" : "💬 Pregúntale a Miratú"}
      </button>

      {chatOpen && (
        <div className="fixed bottom-20 right-5 z-30 flex h-[70vh] w-[min(420px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-[#faf7f2] shadow-2xl">
          <div className="sans border-b border-stone-200 bg-white px-4 py-3 text-sm font-bold">
            Miratú · tu asistente para vivir Santiago
          </div>
          <Chat userLocation={location} />
        </div>
      )}
    </div>
  );
}
