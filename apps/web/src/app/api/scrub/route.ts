import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
    const logFilePath = path.join(process.cwd(), 'scrub-debug.log');
    const log = (msg: string) => {
        const time = new Date().toISOString();
        try {
            fs.appendFileSync(logFilePath, `[${time}] ${msg}\n`);
        } catch (e) { console.error('Logging failed:', e); }
    };

    try {
        log('--- New Scrub Request ---');
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            log('Error: GEMINI_API_KEY missing');
            return NextResponse.json({ error: 'GEMINI_API_KEY missing' }, { status: 500 });
        }

        const { text } = await req.json();
        if (!text) {
            log('Error: No text provided');
            return NextResponse.json({ error: 'No text provided' }, { status: 400 });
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

        const prompt = `Persona: You are a Senior Cybersecurity Auditor. Your goal is to identify PII, credentials, and sensitive data.
        
Task: Analyze the text and return a JSON array of objects to redact.
Return [] if clean.
[{"match": "exact string", "category": "API_KEY/PII/IP", "confidence_score": 0.9}]

Text:
"""${text}"""
`;

        for (const modelName of modelsToTry) {
            try {
                log(`Attempting scrub with model: ${modelName}`);
                const model = genAI.getGenerativeModel({ model: modelName });

                const result = await model.generateContent(prompt);
                rawText = result.response.text().trim();
                log(`Success with ${modelName}. Response length: ${rawText.length}`);
                success = true;
                break;
            } catch (err: any) {
                log(`Model ${modelName} failed: ${err.message}`);
                lastError = err.message;
                continue;
            }
        }

        if (!success) {
            throw new Error(`All models failed. Last error: ${lastError}`);
        }

        // Robust JSON extraction (Brace-Check)
        let jsonStr = rawText;
        const firstBrace = rawText.indexOf('[');
        const lastBrace = rawText.lastIndexOf(']');

        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
            jsonStr = rawText.substring(firstBrace, lastBrace + 1);
        } else {
            jsonStr = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        }

        let redactions = [];
        try {
            redactions = JSON.parse(jsonStr);
            log(`Found ${redactions.length} potential redactions`);
        } catch (e) {
            log(`JSON Parse Failed: ${e}. Raw snippet: ${rawText.substring(0, 100)}`);
            redactions = [];
        }

        let scrubbedText = text;
        if (Array.isArray(redactions)) {
            redactions.sort((a: any, b: any) => (b.match?.length || 0) - (a.match?.length || 0));
            for (const item of redactions) {
                if (item.match && item.category) {
                    const safeMatch = item.match.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const regex = new RegExp(safeMatch, 'g');
                    scrubbedText = scrubbedText.replace(regex, `[REDACTED_${item.category}]`);
                }
            }
        }

        return NextResponse.json({ scrubbedText, redactions });

    } catch (error: any) {
        log(`Critical Scrub Error: ${error.message}`);
        return NextResponse.json({ error: 'Failed to scrub text' }, { status: 500 });
    }
}
