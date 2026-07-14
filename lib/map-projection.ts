import type { GeoPoint } from "@/lib/types";

export interface Projected {
  xPercent: number;
  yPercent: number;
}

// Simple equirectangular projection into a 0-100% box, padded so pins near
// the edges of the bounding box aren't clipped by the frame.
export function createProjector(points: GeoPoint[], padding = 0.14) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latRange = maxLat - minLat || 1;
  const lngRange = maxLng - minLng || 1;

  return (point: GeoPoint): Projected => {
    const xRaw = (point.lng - minLng) / lngRange;
    const yRaw = (point.lat - minLat) / latRange;
    return {
      xPercent: (padding + xRaw * (1 - padding * 2)) * 100,
      yPercent: (padding + (1 - yRaw) * (1 - padding * 2)) * 100,
    };
  };
}
