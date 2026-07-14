import type { GeoPoint } from "@/lib/types";

export function mapsUrl(target: { location?: GeoPoint; address?: string }): string | undefined {
  if (target.location) {
    return `https://maps.google.com/?q=${target.location.lat},${target.location.lng}`;
  }
  if (target.address) {
    return `https://maps.google.com/?q=${encodeURIComponent(target.address)}`;
  }
  return undefined;
}
