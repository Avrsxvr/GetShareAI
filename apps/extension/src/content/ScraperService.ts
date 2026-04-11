import { ScraperUtils } from './ScraperUtils';

export class ScraperService {
    /**
     * High-reliability extraction of AI responses from supported domains like ChatGPT or Claude.
     * Uses prioritized selectors and shadow-piercing to handle breaking layout changes.
     */
    extractLogicFromNode(element?: HTMLElement): string | null {
        // Find the most relevant node based on current context
        const assistantMessageNode = ScraperUtils.findBestResponseNode(element);

        if (assistantMessageNode) {
            // Get the rich payload (HTML) for high-fidelity conversion on the backend.
            const payload = ScraperUtils.getPayload(assistantMessageNode);
            
            // Log for debugging if needed (100k+ char check)
            if (payload.length > 50000) {
                console.log(`[GetShareAI] Large message detected: ${Math.round(payload.length/1024)} KB`);
            }

            return payload.trim() || null;
        }

        return null;
    }

    /**
     * Efficiently scans the entire visible chat for all possible logic chunks.
     * Scalable to thousands of messages thanks to lightweight string-based payload handling.
     */
    scrapeAllVisible(): string[] {
        const assistantNodes = document.querySelectorAll<HTMLElement>('[data-message-author-role="assistant"]');
        const contents: string[] = [];
        
        assistantNodes.forEach(node => {
            const content = this.extractLogicFromNode(node);
            if (content) contents.push(content);
        });
        
        return contents;
    }
}
