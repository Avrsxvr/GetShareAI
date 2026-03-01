import { ScraperService } from './ScraperService';

export class InjectionService {
    private scraper: ScraperService;

    constructor() {
        this.scraper = new ScraperService();
    }

    /**
     * Injects a "Fork" button next to AI generated messages.
     */
    injectForkButtons(): void {
        // Example logic targetting Assistant nodes
        const assistantNodes = document.querySelectorAll<HTMLElement>('[data-message-author-role="assistant"]');

        assistantNodes.forEach((node) => {
            // Prevent duplicate buttons
            if (node.querySelector('.getshareai-fork-btn')) return;

            const button = document.createElement('button');
            button.innerText = 'Fork Logic';
            button.className = 'getshareai-fork-btn';
            button.style.cssText = 'background: #10a37f; color: white; padding: 4px 8px; border-radius: 4px; border: none; cursor: pointer; margin-top: 8px; font-size: 12px;';

            button.addEventListener('click', () => {
                const content = this.scraper.extractLogicFromNode(node);
                if (content) {
                    this.handleForkAction(content);
                }
            });

            node.appendChild(button);
        });
    }

    private handleForkAction(content: string) {
        // Send a message to the Background script to process the data
        chrome.runtime.sendMessage({
            type: 'FORK_LOGIC',
            payload: { content, url: window.location.href }
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error('Error communicating with background worker:', chrome.runtime.lastError);
                this.showToast('Failed to fork logic. Please try again.', 'error');
                return;
            }

            if (response && response.success) {
                this.showToast('Logic forked successfully!', 'success');
            } else {
                this.showToast('Failed to fork logic.', 'error');
            }
        });
    }

    private showToast(message: string, type: 'success' | 'error') {
        // Very simple toast implementation
        const toast = document.createElement('div');
        toast.innerText = message;
        toast.style.cssText = `position: fixed; bottom: 20px; right: 20px; padding: 10px 20px; border-radius: 4px; color: white; z-index: 10000; background: ${type === 'success' ? '#10a37f' : '#ef4444'};`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
}
