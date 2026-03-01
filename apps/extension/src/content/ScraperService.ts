export class ScraperService {
    /**
     * Extracts AI responses from supported domains like ChatGPT or Claude.
     */
    extractLogicFromNode(element: HTMLElement): string | null {
        // Basic standard parsing logic, depends on target application's DOM
        // For ChatGPT, look for data-message-author-role="assistant"
        const assistantMessageNode = element.closest('[data-message-author-role="assistant"]');

        if (assistantMessageNode) {
            // Gather raw text content or markdown representations
            return assistantMessageNode.textContent || null;
        }

        return null;
    }
}
