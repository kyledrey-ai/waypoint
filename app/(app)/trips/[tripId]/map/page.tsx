import { MapScreen } from "@/components/screens/map-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <MapScreen tripId={tripId} />;
}
