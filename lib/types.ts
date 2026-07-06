export type Category =
  | "arte"
  | "musica"
  | "patrimonio"
  | "oficios"
  | "deporte"
  | "culinario"
  | "naturaleza";

export interface Rating {
  value: number;
  source: string;
  url?: string | null;
}

export interface Place {
  id: string;
  name: string;
  category: Category;
  themes: string[];
  comuna: string;
  address: string | null;
  lat: number;
  lng: number;
  description: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  instagram: string | null;
  rating: Rating | null;
  priceLevel: string | null;
  hours: string | null;
  images: string[];
  sources: string[];
  tips: string | null;
  addedAt?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  arte: "Arte y museos",
  musica: "Música y escena",
  patrimonio: "Patrimonio",
  oficios: "Oficios y mercados",
  deporte: "Deporte",
  culinario: "Culinario",
  naturaleza: "Naturaleza",
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  arte: "🎨",
  musica: "🎷",
  patrimonio: "🏛️",
  oficios: "🧶",
  deporte: "🚴",
  culinario: "☕",
  naturaleza: "🌿",
};
