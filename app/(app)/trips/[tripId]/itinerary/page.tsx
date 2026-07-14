import { ItineraryScreen } from "@/components/screens/itinerary-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <ItineraryScreen tripId={tripId} />;
}
