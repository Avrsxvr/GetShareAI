import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@/utils/supabase/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
    const logPath = path.join(process.cwd(), 'publish-debug.log');
    const log = (msg: string) => {
        const time = new Date().toISOString();
        fs.appendFileSync(logPath, `[${time}] ${msg}\n`);
    };

    try {
        log('--- New Publish Request ---');
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            log('Error: GEMINI_API_KEY missing');
            return NextResponse.json({ error: 'GEMINI_API_KEY is not configured in .env.local' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const supabase = await createClient();

        const { analysis, contextUrl } = await request.json();
        log('Received request body.');

        if (!analysis || !analysis.refined_solution) {
            log('Error: Missing analysis data');
            return NextResponse.json({ error: 'Missing analysis data' }, { status: 400 });
        }

        log('Generating embedding...');
        // Generate embedding using Gemini's embedding model
        const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
        const embeddingResult = await embeddingModel.embedContent(analysis.refined_solution);
        const embedding = embeddingResult.embedding.values;
        log(`Embedding generated. Length: ${embedding.length}`);

        log('Inserting into Supabase...');
        // Save to Supabase
        const { data: chunk, error } = await supabase
            .from('logic_chunks')
            .insert({
                content: analysis.refined_solution,
                metadata: {
                    title: analysis.title,
                    tags: analysis.tags,
                    problem_summary: analysis.problem_summary,
                    main_crux: analysis.main_crux,
                    target_audience: analysis.target_audience,
                    quality_rating: analysis.quality_rating,
                    original_url: contextUrl,
                },
                embedding,
            })
            .select('id')
            .single();

        if (error) {
            log(`Supabase Insert Error: ${JSON.stringify(error)}`);
            throw error;
        }

        log(`Successfully published. Chunk ID: ${chunk.id}`);
        return NextResponse.json({ success: true, chunkId: chunk.id });

    } catch (error: any) {
        log(`API Publish Error: ${error.message}\nStack: ${error.stack}`);
        console.error('API Publish Error:', error);
        return NextResponse.json({ error: 'Failed to publish logic chunk', details: error.message }, { status: 500 });
    }
}
