import { AppShell } from "@/components/layout/app-shell";
import { AppDataProvider } from "@/components/providers/app-data-provider";
import { getAppData } from "@/lib/repository";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialData = await getAppData();

  return (
    <AppDataProvider initialData={initialData}>
      <AppShell>{children}</AppShell>
    </AppDataProvider>
  );
}
