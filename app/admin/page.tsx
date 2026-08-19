import AdminConsole from "./AdminConsole";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return <AdminConsole initialSection="overview" demo={!process.env.NEXT_PUBLIC_SUPABASE_URL} />;
}

