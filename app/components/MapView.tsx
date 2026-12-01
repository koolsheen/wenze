import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import type { Map as LeafletMap, Marker } from "leaflet";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href: string;
}

/**
 * OpenStreetMap map with price pins. Leaflet touches `window`, so it is only
 * loaded in the browser. Swap the tile URL for a paid provider before launch.
 */
export function MapView({
  center,
  zoom,
  points,
  activeId,
  onHover,
  className = "",
}: {
  center: [number, number];
  zoom: number;
  points: MapPoint[];
  activeId?: string | null;
  onHover?: (id: string | null) => void;
  className?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<Map<string, Marker>>(new Map());
  const navigate = useNavigate();
  const hoverRef = useRef(onHover);
  hoverRef.current = onHover;

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !el.current || map.current) return;
      map.current = L.map(el.current, { zoomControl: true, scrollWheelZoom: false }).setView(center, zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map.current);
      drawMarkers(L);
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      markers.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function drawMarkers(Lmod?: typeof import("leaflet")) {
    const L = Lmod ?? (await import("leaflet")).default;
    if (!map.current) return;
    markers.current.forEach((m) => m.remove());
    markers.current.clear();
    for (const p of points) {
      const icon = L.divIcon({ html: `<div class="roomi-pin">${p.label}</div>`, className: "", iconSize: [0, 0] });
      const m = L.marker([p.lat, p.lng], { icon }).addTo(map.current);
      if (p.href !== "#") m.on("click", () => navigate(p.href));
      m.on("mouseover", () => hoverRef.current?.(p.id));
      m.on("mouseout", () => hoverRef.current?.(null));
      markers.current.set(p.id, m);
    }
    if (points.length > 1) {
      map.current.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: 14 });
    } else {
      map.current.setView(center, zoom);
    }
  }

  // Redraw when the result set or labels change.
  const key = points.map((p) => p.id + p.label).join("|");
  useEffect(() => {
    if (map.current) drawMarkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Highlight the hovered hotel.
  useEffect(() => {
    markers.current.forEach((m, id) => {
      const pin = m.getElement()?.querySelector(".roomi-pin");
      pin?.classList.toggle("is-active", id === activeId);
      if (id === activeId) m.setZIndexOffset(1000);
      else m.setZIndexOffset(0);
    });
  }, [activeId]);

  return <div ref={el} className={`z-0 bg-brand-50 ${className}`} />;
}
