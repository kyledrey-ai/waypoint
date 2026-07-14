import { TripDashboardScreen } from "@/components/screens/trip-dashboard-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <TripDashboardScreen tripId={tripId} />;
}
