import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    try {
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY || 'fake-api-key-for-build',
        });

        const supabase = await createClient();

        // Quick auth check assuming user is signed in
        // const { data: { user } } = await supabase.auth.getUser();
        // if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // For demo purposes, we will mock the user id down below or require it in the request.
        const { content, contextUrl } = await request.json();

        if (!content) {
            return NextResponse.json({ error: 'Missing content' }, { status: 400 });
        }

        // 1. Refine logic with OpenAI
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are an expert software engineer. Refine the provided AI generated logic chunk. Keep it modular and concise." },
                { role: "user", content }
            ],
        });

        const refinedContent = completion.choices[0]?.message?.content || content;

        // 2. Generate Embedding for semantic search
        const embeddingResponse = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: refinedContent,
        });

        const embedding = embeddingResponse.data[0].embedding;

        // 3. Save to Supabase using pgvector
        const { data: chunk, error } = await supabase
            .from('logic_chunks')
            .insert({
                // user_id: user.id, // Uncomment when fully integrated auth
                user_id: "00000000-0000-0000-0000-000000000000", // Placeholder for testing
                content: refinedContent,
                embedding,
                // Optional metadata from contextUrl could be saved to threads here
            })
            .select('id')
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, chunkId: chunk.id });

    } catch (error: any) {
        console.error('Refine API Error:', error);
        return NextResponse.json({ error: 'Failed to process logic chunk', details: error.message }, { status: 500 });
    }
}
