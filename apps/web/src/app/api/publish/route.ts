import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const supabase = await createClient();

        // Ensure user is authenticated
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized. Please sign in.' }, { status: 401 });
        }

        const { analysis, contextUrl } = await request.json();

        if (!analysis || !analysis.refined_solution) {
            return NextResponse.json({ error: 'Missing analysis data' }, { status: 400 });
        }

        // Generate embedding using Gemini's embedding model (768 dimensions)
        const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
        const embeddingResult = await embeddingModel.embedContent(analysis.refined_solution);
        const embedding = embeddingResult.embedding.values;

        // Save to Supabase
        const { data: chunk, error } = await supabase
            .from('logic_chunks')
            .insert({
                user_id: user.id,
                content: analysis.refined_solution,
                metadata: {
                    title: analysis.title,
                    tags: analysis.tags,
                    problem_summary: analysis.problem_summary,
                    logic_crux: analysis.logic_crux || analysis.main_crux, // Ensure frontend compatibility
                    technical_constraints: analysis.technical_constraints,
                    target_audience: analysis.target_audience,
                    quality_rating: analysis.quality_rating,
                    original_url: contextUrl,
                },
                embedding,
            })
            .select('id')
            .single();

        if (error) {
            console.error('Supabase Insert Error:', error);
            throw error;
        }

        return NextResponse.json({ success: true, chunkId: chunk.id });

    } catch (error: any) {
        console.error('API Publish Error:', error);
        return NextResponse.json({ 
            error: 'Failed to publish logic chunk', 
            details: error.message 
        }, { status: 500 });
    }
}
