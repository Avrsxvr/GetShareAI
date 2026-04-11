/**
 * Robust utilities for scraping content from modern, complex web applications
 * like ChatGPT, Claude, and Gemini.
 */
export class ScraperUtils {
    // A prioritized list of selectors for the main response block
    private static SELECTOR_CONFIG = [
        '[data-message-author-role="assistant"]', // Best: Semantic attribute
        '.markdown-body',                         // Common: GitHub-flavored markdown
        '.prose',                                 // Common: Tailwind typography
        '.claude-message',                        // Platform-specific
        '.message-content',                       // Defensive
        'main react-markdown',                    // Structural
    ];

    /**
     * Pierces all open Shadow Roots recursively to find the targeted element.
     */
    static findInShadows(root: Node | ShadowRoot, selector: string): HTMLElement | null {
        // 1. Try immediate search
        const found = (root as HTMLElement).querySelector?.(selector);
        if (found) return found as HTMLElement;

        // 2. Search into all elements that might have shadow roots
        const children = (root as HTMLElement).querySelectorAll?.('*') || [];
        for (const child of Array.from(children)) {
            if (child.shadowRoot) {
                const innerFound = this.findInShadows(child.shadowRoot, selector);
                if (innerFound) return innerFound;
            }
        }

        return null;
    }

    /**
     * Executes the search across all fallback selectors and deep shadows.
     */
    static findBestResponseNode(sourceElement?: HTMLElement): HTMLElement | null {
        const root = document.body;
        
        // If we have a source element (click target), start searching from its closest message container
        if (sourceElement) {
            const container = sourceElement.closest('[data-message-author-role="assistant"]') as HTMLElement;
            if (container) return container;
        }

        for (const selector of this.SELECTOR_CONFIG) {
            const node = this.findInShadows(root, selector);
            if (node) return node;
        }

        return null;
    }

    /**
     * Cleanly extracts HTML or Text while handling massive scale.
     */
    static getPayload(node: HTMLElement): string {
        // We prefer outerHTML because the backend AI is better at parsing tables/code
        // than basic innerText tools.
        return node.outerHTML || node.innerText || '';
    }
}
