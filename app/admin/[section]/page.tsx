import AdminConsole from "../AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <AdminConsole initialSection={section} demo={!process.env.NEXT_PUBLIC_SUPABASE_URL} />;
}

