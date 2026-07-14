import { ReservationsScreen } from "@/components/screens/reservations-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <ReservationsScreen tripId={tripId} />;
}
