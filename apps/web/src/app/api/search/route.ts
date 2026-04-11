import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    try {
        const { query } = await request.json();

        if (!query || typeof query !== 'string' || query.trim().length === 0) {
            return NextResponse.json({ error: 'A search query is required.' }, { status: 400 });
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'GEMINI_API_KEY is not configured.' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const supabase = await createClient();

        // 1. Check Auth
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // 2. Embed the search query (768 dimensions)
        const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
        const embeddingResult = await embeddingModel.embedContent(query.trim());
        const queryEmbedding = embeddingResult.embedding.values;

        // 3. Run vector similarity search in Supabase
        const { data: matches, error: rpcError } = await supabase.rpc('match_logic_chunks', {
            query_embedding: queryEmbedding,
            match_threshold: 0.1,
            match_count: 20,
        });

        if (rpcError) {
            console.error('Supabase RPC Error:', rpcError);
            return NextResponse.json({ error: 'Search failed.', details: rpcError.message }, { status: 500 });
        }

        if (!matches || matches.length === 0) {
            return NextResponse.json({ results: [] });
        }

        // 4. Fetch full records
        const matchIds = matches.map((m: any) => m.id);
        const { data: fullChunks, error: fetchError } = await supabase
            .from('logic_chunks')
            .select('*')
            .in('id', matchIds);

        if (fetchError) {
            console.error('Fetch Full Chunks Error:', fetchError);
            return NextResponse.json({ error: 'Failed to retrieve full records.', details: fetchError.message }, { status: 500 });
        }

        // 5. Merge and Sort
        const results = fullChunks.map(chunk => {
            const match = matches.find((m: any) => m.id === chunk.id);
            return {
                ...chunk,
                similarity: match?.similarity || 0
            };
        }).sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

        return NextResponse.json({ results });

    } catch (error: any) {
        console.error('Search API Error:', error);
        return NextResponse.json({ error: 'An unexpected error occurred.', details: error.message }, { status: 500 });
    }
}
