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

        // 1. Authentication Check
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { content, contextUrl } = await request.json();
        if (!content) return NextResponse.json({ error: 'Missing content' }, { status: 400 });

        // --- PIPELINE START ---
        
        // 2. STAGE 1: PII Scrubbing (Flash - Economical/Fast)
        // Note: Even with HTML, we scan for PII patterns.
        const flashModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const scrubPrompt = `Persona: Senior Cybersecurity Auditor. 
Task: Identify PII, credentials, or sensitive data in the text.
Return a JSON array of objects to redact: [{"match": "string", "category": "API_KEY/PII/IP"}]. Return [] if clean.
Text: """${content}"""`;
        
        const scrubResult = await flashModel.generateContent(scrubPrompt);
        const scrubRaw = scrubResult.response.text().trim();
        let processedContent = content;
        
        try {
            const firstBracket = scrubRaw.indexOf('[');
            const lastBracket = scrubRaw.lastIndexOf(']');
            if (firstBracket !== -1 && lastBracket !== -1) {
                const redactions = JSON.parse(scrubRaw.substring(firstBracket, lastBracket + 1));
                for (const item of redactions) {
                   if (item.match) {
                       const regex = new RegExp(item.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
                       processedContent = processedContent.replace(regex, `[REDACTED_${item.category || 'SENSITIVE'}]`);
                   }
                }
            }
        } catch (e) { console.error('Scrub JSON Parse Error:', e); }

        // 3. STAGE 2: High-Fidelity Conversion & Analysis
        // We use Pro for better HTML-to-Markdown mapping and structured reasoning.
        const analysisModel = genAI.getGenerativeModel({ 
            model: "gemini-1.5-pro", 
            generationConfig: { temperature: 0.1, responseMimeType: "application/json" }
        });

        const analysisPrompt = `Task: You are receiving high-fidelity raw HTML content extracted from an AI chat (ChatGPT/Claude/Gemini).
Step 1: Parse the HTML and convert it into high-quality technical Markdown, preserving all tables, code samples, and logical structure.
Step 2: Use the converted content to generate a detailed logic document in JSON format.

{
  "title": "Clear technical title",
  "tags": ["relevant", "keywords"],
  "problem_summary": "In-depth summary of the problem",
  "logic_crux": "The absolute core technical insight",
  "technical_constraints": "Tech stack, versions, environmental limits",
  "target_audience": "Intended dev level",
  "quality_rating": 1-10,
  "refined_solution": "Full, exhaustive technical guide including code and architectural diagrams (if applicable)."
}
Raw HTML/Payload:
${processedContent}`;

        const analysisResult = await analysisModel.generateContent(analysisPrompt);
        const analysisJson = JSON.parse(analysisResult.response.text());

        // 4. STAGE 3: Semantic Embedding (Vector Search Backend)
        const embeddingModel = genAI.getGenerativeModel({ model: 'gemini-embedding-001' });
        const embeddingResult = await embeddingModel.embedContent(analysisJson.refined_solution);
        const embedding = embeddingResult.embedding.values;

        // 5. STAGE 4: Database Persistence (Atomic)
        const { data: chunk, error } = await supabase
            .from('logic_chunks')
            .insert({
                user_id: user.id,
                content: analysisJson.refined_solution,
                embedding,
                metadata: {
                    title: analysisJson.title,
                    tags: analysisJson.tags,
                    problem_summary: analysisJson.problem_summary,
                    logic_crux: analysisJson.logic_crux,
                    technical_constraints: analysisJson.technical_constraints,
                    target_audience: analysisJson.target_audience,
                    quality_rating: analysisJson.quality_rating,
                    original_url: contextUrl,
                    is_scrubbed: true,
                    extraction_method: 'html_outer'
                }
            })
            .select('id')
            .single();

        if (error) {
            console.error('Supabase Store Error:', error);
            throw error;
        }

        // --- PIPELINE END ---

        return NextResponse.json({ 
            success: true, 
            chunkId: chunk.id,
            analysis: analysisJson 
        });

    } catch (error: any) {
        console.error('Unified Refine API Error:', error);
        return NextResponse.json({ 
            error: 'Failed to process logic chunk', 
            details: error.message 
        }, { status: 500 });
    }
}
