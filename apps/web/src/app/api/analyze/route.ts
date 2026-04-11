import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: Request) {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'GEMINI_API_KEY missing' }, { status: 500 });
        }

        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { content } = await request.json();
        if (!content) {
            return NextResponse.json({ error: 'Missing content' }, { status: 400 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);

        const modelsToTry = [
            'gemini-flash-latest',
            'gemini-pro-latest',
            'gemini-2.0-flash-lite',
            'gemini-1.5-flash',
            'gemini-2.0-flash'
        ];

        let rawText = '';
        let success = false;
        let lastError = '';

        const promptTemplate = `Task: Analyze the provided chat log and generate a technical logic document in JSON format.
        
Log to analyze:
${content}
        
Output MUST be valid JSON with this structure:
{
  "title": "A technical title",
  "tags": ["tag1", "tag2"],
  "problem_summary": "Extensive paragraph about the technical problem",
  "logic_crux": "The core technical solution/logic in detail",
  "technical_constraints": "Versions, Hardware, and environment constraints",
  "target_audience": "Role-specific engineering level",
  "quality_rating": 9,
  "refined_solution": "Exhaustive technical documentation. Include code, explanations, and architectural details. BE VERY EXHAUSTIVE."
}`;

        for (const modelName of modelsToTry) {
            try {
                console.log(`Attempting analysis with model: ${modelName}`);
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: {
                        maxOutputTokens: 8192,
                        temperature: 0.1,
                        topP: 0.95
                    }
                });

                const result = await model.generateContent(promptTemplate);
                rawText = result.response.text().trim();
                console.log(`Success with ${modelName}. Response length: ${rawText.length}`);
                success = true;
                break;
            } catch (err: any) {
                console.log(`Model ${modelName} failed: ${err.message}`);
                lastError = err.message;
                continue;
            }
        }

        if (!success) {
            throw new Error(`All analysis models failed. Last error: ${lastError}`);
        }

        // Robust JSON extraction (Brace-Check)
        let jsonStr = rawText;
        const firstBrace = rawText.indexOf('{');
        const lastBrace = rawText.lastIndexOf('}');

        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            jsonStr = rawText.substring(firstBrace, lastBrace + 1);
        } else {
            // Fallback cleaning
            jsonStr = rawText
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/```\s*$/i, '')
                .trim();
        }

        let analysis;
        try {
            analysis = JSON.parse(jsonStr);
            console.log('JSON parsed successfully');
        } catch (parseError: any) {
            console.log(`JSON Parse Failed: ${parseError.message}. Snippet: ${rawText.substring(0, 200)}`);
            throw new Error(`Invalid AI response format: ${parseError.message}`);
        }

        // Validate required fields
        const required = ['title', 'tags', 'problem_summary', 'logic_crux', 'technical_constraints', 'target_audience', 'quality_rating', 'refined_solution'];
        for (const field of required) {
            if (!(field in analysis)) throw new Error(`Missing field "${field}" in AI response`);
        }

        return NextResponse.json({ success: true, analysis });

    } catch (error: any) {
        console.log(`API Analyze Critical Error: ${error.message}`);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
