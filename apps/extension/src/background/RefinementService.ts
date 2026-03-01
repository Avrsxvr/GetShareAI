export class RefinementService {
    /**
     * Sends raw chat to Gemini for deep PII and sensitive data redaction.
     */
    async scrubChunk(content: string): Promise<any> {
        try {
            const apiUrl = 'http://localhost:3000/api/scrub';

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: content }),
            });

            if (!response.ok) {
                throw new Error(`Failed to scrub chunk: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('RefinementService Scrub Error:', error);
            throw error;
        }
    }

    /**
     * Forwards extracted logic to the central Next.js API for OpenAI analysis.
     */
    async analyzeChunk(content: string, contextUrl: string): Promise<any> {
        try {
            const apiUrl = 'http://localhost:3000/api/analyze';

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content, contextUrl }),
            });

            if (!response.ok) {
                throw new Error(`Failed to analyze chunk: ${response.statusText}`);
            }

            const data = await response.json();
            return data.analysis;
        } catch (error) {
            console.error('RefinementService Analyze Error:', error);
            throw error;
        }
    }

    /**
     * Publishes the approved analysis to the database.
     */
    async publishChunk(analysis: any, contextUrl: string): Promise<string> {
        try {
            const apiUrl = 'http://localhost:3000/api/publish';

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ analysis, contextUrl }),
            });

            if (!response.ok) {
                throw new Error(`Failed to publish chunk: ${response.statusText}`);
            }

            const data = await response.json();
            return data.chunkId;
        } catch (error) {
            console.error('RefinementService Publish Error:', error);
            throw error;
        }
    }
}
