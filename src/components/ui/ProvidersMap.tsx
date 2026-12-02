import { useEffect, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "@/components/ui/Icon";
import { getSpecialty } from "@/lib/catalog";
import type { ProviderListItem } from "@/types/database";

// Centro por defecto cuando no hay geolocalización real del cliente en
// este MVP (ver useNearbyProviders) — coincide con el location_label de
// demo "Palermo, CABA". Si el navegador da permiso, se usa la ubicación
// real en su lugar.
const PALERMO_CENTER: [number, number] = [-34.5875, -58.4205];

// Pin con forma de "ubicación" (la gota clásica de mapas) en vez del
// ícono default de Leaflet — evita el problema conocido de rutas de
// imagen rotas con bundlers (Vite/webpack), permite colorear por estado
// (verde funcional = disponible ahora, navy = agendado, mismo rol que el
// Badge "Disponible ahora" del resto de la app) y, adentro, muestra el
// mismo ícono de oficio que las píldoras de "Categorías" del home — así
// se distingue de un vistazo qué profesional es cada pin.
function pinIcon(specialtyId: string | undefined, color: string) {
  const iconName = getSpecialty(specialtyId)?.specialty.icon ?? "briefcase";
  // La gota está rotada -45° para la forma de pin; el ícono de adentro
  // se contrarrota +45° para quedar derecho.
  const iconHtml = renderToStaticMarkup(<Icon name={iconName} />);
  return L.divIcon({
    className: "",
    html: `<div style="width:32px;height:32px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid #fffbf7;box-shadow:0 1px 4px rgba(7,13,52,0.35);display:flex;align-items:center;justify-content:center">
      <div style="transform:rotate(45deg);font-size:15px;color:#fffbf7;display:flex">${iconHtml}</div>
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -34]
  });
}

export function ProvidersMap({ providers }: { providers: ProviderListItem[] }) {
  const [center, setCenter] = useState<[number, number]>(PALERMO_CENTER);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCenter([pos.coords.latitude, pos.coords.longitude]),
      () => {
        /* permiso denegado o no disponible: se queda con el centro por defecto */
      },
      { timeout: 4000 }
    );
  }, []);

  const withLocation = providers.filter(
    (p): p is ProviderListItem & { location_lat: number; location_lng: number } =>
      p.location_lat != null && p.location_lng != null
  );

  return (
    <div className="pm-map h-64 w-full overflow-hidden rounded-xl border-2 border-navy/15 dark:border-cream/15">
      <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={{ height: "100%", width: "100%" }}>
        {/* OSM estándar: Wikimedia (la opción anterior) empezó a devolver
            403 en los tiles, y CartoDB Positron (la opción antes de esa)
            empezó a pedir API key. Este no pide key y no tiene ese
            problema. Igual que cualquier tile raster por zoom, las calles
            chicas recién aparecen al acercar el zoom. */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withLocation.map((p) => (
          <Marker
            key={p.profile_id}
            position={[p.location_lat, p.location_lng]}
            icon={pinIcon(p.specialties[0], p.available_now ? "#56c689" : "#052c7c")}
          >
            <Popup>
              <strong>{p.profile.full_name}</strong>
              <br />
              {p.work_zone}
              <br />
              {p.available_now ? "Disponible ahora" : p.next_slot_label ?? "No disponible"}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      {withLocation.length === 0 && (
        <p className="mt-2 px-1 font-tech text-xs text-navy/50 dark:text-cream/50">
          Ninguno de estos profesionales tiene ubicación cargada todavía.
        </p>
      )}
    </div>
  );
}
