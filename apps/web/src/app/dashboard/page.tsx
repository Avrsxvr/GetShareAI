import { createClient } from '@/utils/supabase/server';
import DashboardClient from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const supabase = await createClient();

  const { data: chunks } = await supabase
    .from('logic_chunks')
    .select('*')
    .order('created_at', { ascending: false });

  return <DashboardClient initialChunks={chunks || []} />;
}
