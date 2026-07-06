"use client";

import { useState } from "react";
import type { Place } from "@/lib/types";
import { CATEGORY_EMOJI, CATEGORY_LABELS } from "@/lib/types";
import { wazeUrl, mapsUrl, formatDistance } from "@/lib/geo";

export default function PlaceCard({
  place,
  distanceKm,
}: {
  place: Place;
  distanceKm?: number | null;
}) {
  const [imgError, setImgError] = useState(false);
  const img = !imgError && place.images?.[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative h-44 w-full bg-stone-100">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img}
            alt={place.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            {CATEGORY_EMOJI[place.category]}
          </div>
        )}
        <span className="sans absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-stone-700">
          {CATEGORY_EMOJI[place.category]} {CATEGORY_LABELS[place.category]}
        </span>
        {typeof distanceKm === "number" && (
          <span className="sans absolute right-3 top-3 rounded-full bg-orange-700/90 px-3 py-1 text-xs font-medium text-white">
            {formatDistance(distanceKm)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-snug">{place.name}</h3>
          {place.rating && (
            <span
              className="sans shrink-0 rounded-md bg-amber-100 px-2 py-0.5 text-sm font-semibold text-amber-800"
              title={`Fuente: ${place.rating.source}`}
            >
              ★ {place.rating.value.toFixed(1)}
            </span>
          )}
        </div>

        <p className="sans text-xs uppercase tracking-wide text-stone-500">
          {place.comuna}
          {place.priceLevel ? ` · ${place.priceLevel}` : ""}
        </p>

        <p className="text-sm leading-relaxed text-stone-700">
          {place.description}
        </p>

        {place.tips && (
          <p className="sans rounded-lg bg-orange-50 px-3 py-2 text-xs text-orange-900">
            💡 {place.tips}
          </p>
        )}

        <dl className="sans mt-1 space-y-1 text-xs text-stone-600">
          {place.hours && <div>🕐 {place.hours}</div>}
          {place.address && <div>📍 {place.address}</div>}
          {place.phone && (
            <div>
              📞 <a className="hover:underline" href={`tel:${place.phone}`}>{place.phone}</a>
            </div>
          )}
          {place.email && (
            <div>
              ✉️ <a className="hover:underline" href={`mailto:${place.email}`}>{place.email}</a>
            </div>
          )}
        </dl>

        <div className="sans mt-auto flex flex-wrap gap-2 pt-3">
          <a
            href={wazeUrl(place.lat, place.lng)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
          >
            Ir con Waze
          </a>
          <a
            href={mapsUrl(place.lat, place.lng)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            Mapa
          </a>
          {place.website && (
            <a
              href={place.website}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              Sitio web
            </a>
          )}
          {place.instagram && (
            <a
              href={
                place.instagram.startsWith("http")
                  ? place.instagram
                  : `https://instagram.com/${place.instagram.replace(/^@/, "")}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              Instagram
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
