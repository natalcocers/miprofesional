// Fotos de "Trabajos realizados" de ejemplo (pedido de Natalia — sin
// depender de Supabase, ver src/hooks/useGallery.ts).
import carpinterofotoabajo from "@/assets/gallery/carpinterofotoabajo.png";
import cerrajeraabajo from "@/assets/gallery/cerrajeraabajo.webp";
import carpinteriaAbajo1 from "@/assets/gallery/carpinteria-abajo-1.webp";
import carpinteriaAbajo2 from "@/assets/gallery/carpinteria-abajo-2.webp";
import type { ProviderGalleryItem } from "@/types/database";

export const mockGallery: ProviderGalleryItem[] = [
  {
    id: "g1",
    profile_id: "mock-carpintero-2",
    image_url: carpinterofotoabajo,
    created_at: ""
  },
  {
    id: "g2",
    profile_id: "mock-cerrajeria",
    image_url: cerrajeraabajo,
    created_at: ""
  },
  {
    id: "g3",
    profile_id: "mock-carpinteria",
    image_url: carpinteriaAbajo1,
    created_at: ""
  },
  {
    id: "g4",
    profile_id: "mock-carpinteria",
    image_url: carpinteriaAbajo2,
    created_at: ""
  }
];
