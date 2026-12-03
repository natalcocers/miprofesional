// Fotos de "Trabajos realizados" de ejemplo (pedido de Natalia — sin
// depender de Supabase, ver src/hooks/useGallery.ts).
import carpinterofotoabajo from "@/assets/gallery/carpinterofotoabajo.png";
import luciafernandez from "@/assets/gallery/luciafernandez.webp";
import carpinteriaAbajo1 from "@/assets/gallery/carpinteria-abajo-1.webp";
import carpinteriaAbajo2 from "@/assets/gallery/carpinteria-abajo-2.webp";
import martinperez from "@/assets/gallery/martinperez.jpg";
import ramirofloresTrabajo1 from "@/assets/gallery/ramiroflores-1.jpg";
import ramirofloresTrabajo2 from "@/assets/gallery/ramiroflores-2.webp";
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
    image_url: luciafernandez,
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
  },
  {
    id: "g5",
    profile_id: "mock-plomeria",
    image_url: martinperez,
    created_at: ""
  },
  {
    id: "g6",
    profile_id: "mock-gas-1",
    image_url: ramirofloresTrabajo1,
    created_at: ""
  },
  {
    id: "g7",
    profile_id: "mock-gas-1",
    image_url: ramirofloresTrabajo2,
    created_at: ""
  }
];
