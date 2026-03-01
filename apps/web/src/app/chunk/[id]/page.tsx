import { createClient } from '@/utils/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ChunkDetailView from './ChunkDetailView';

export const dynamic = 'force-dynamic';

interface Props {
    params: Promise<{ id: string }>;
}

export default async function ChunkPage({ params }: Props) {
    const { id } = await params;
    const supabase = await createClient();

    const { data: chunk, error } = await supabase
        .from('logic_chunks')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !chunk) {
        notFound();
    }

    return <ChunkDetailView chunk={chunk} />;
}
