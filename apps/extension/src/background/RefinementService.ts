/**
 * Orchestrates communication with the Next.js backend refinery.
 */
export class RefinementService {
    /**
     * Forwards the extracted HTML logic directly to the backend for high-fidelity conversion.
     * This method is designed to handle very large payloads (100k+ chars).
     */
    async refineAndPublish(content: string, contextUrl: string): Promise<any> {
        try {
            // Target the unified endpoint on the web application
            const apiUrl = 'http://localhost:3000/api/refine';

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    content, 
                    contextUrl,
                    metadata: {
                        platform: this.detectPlatform(contextUrl),
                        timestamp: new Date().toISOString()
                    }
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Refinery Error: ${response.statusText}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('[GetShareAI] RefinementService Error:', error);
            throw error;
        }
    }

    private detectPlatform(url: string): string {
        if (url.includes('chatgpt.com')) return 'chatgpt';
        if (url.includes('claude.ai')) return 'claude';
        if (url.includes('gemini.google.com')) return 'gemini';
        return 'unknown';
    }
}
