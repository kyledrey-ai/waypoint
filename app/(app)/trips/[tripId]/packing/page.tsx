import { PackingScreen } from "@/components/screens/packing-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <PackingScreen tripId={tripId} />;
}
