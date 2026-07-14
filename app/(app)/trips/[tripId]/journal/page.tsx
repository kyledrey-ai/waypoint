import { JournalScreen } from "@/components/screens/journal-screen";

export default async function Page({ params }: { params: Promise<{ tripId: string }> }) {
  const { tripId } = await params;
  return <JournalScreen tripId={tripId} />;
}
