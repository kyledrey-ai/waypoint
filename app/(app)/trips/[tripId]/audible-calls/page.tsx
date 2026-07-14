import { AudibleCallsScreen } from "@/components/screens/audible-calls-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <AudibleCallsScreen tripId={tripId} />;
}
