import { ScraperService } from './ScraperService';

export class InjectionService {
    private scraper: ScraperService;

    constructor() {
        this.scraper = new ScraperService();
    }

    /**
     * Resiliently scans and adds "Fork" buttons to all assistant messages.
     * Uses semantic markers to prevent duplicates and handles dynamic loading.
     */
    injectForkButtons(): void {
        const assistantNodes = document.querySelectorAll<HTMLElement>('[data-message-author-role="assistant"]');

        assistantNodes.forEach((node) => {
            // Check if already injected
            if (node.querySelector('.getshareai-fork-btn')) return;

            const button = document.createElement('button');
            button.innerText = 'Fork Logic';
            button.className = 'getshareai-fork-btn';
            
            // Scalable styling: Use a clear, distinguishable brand color
            button.style.cssText = `
                background: #6366f1; 
                color: white; 
                padding: 6px 12px; 
                border-radius: 6px; 
                border: 1px solid rgba(255,255,255,0.1); 
                cursor: pointer; 
                margin-top: 12px; 
                font-size: 11px; 
                font-weight: 500;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                gap: 4px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            `;

            button.onmouseover = () => button.style.background = '#4f46e5';
            button.onmouseleave = () => button.style.background = '#6366f1';

            button.addEventListener('click', (e) => {
                e.stopPropagation();
                
                // Show immediate feedback
                button.innerText = 'Refining...';
                button.style.opacity = '0.7';
                button.style.cursor = 'wait';
                button.disabled = true;

                const content = this.scraper.extractLogicFromNode(node);
                if (content) {
                    this.handleForkAction(content, button);
                } else {
                    this.showToast('Could not extract content. Try again.', 'error');
                    this.resetButton(button);
                }
            });

            node.appendChild(button);
        });
    }

    private handleForkAction(content: string, button: HTMLButtonElement) {
        chrome.runtime.sendMessage({
            type: 'FORK_LOGIC',
            payload: { content, url: window.location.href }
        }, (response) => {
            this.resetButton(button);

            if (chrome.runtime.lastError) {
                console.error('[GetShareAI] Communication Error:', chrome.runtime.lastError);
                this.showToast('Backend connection failed. Is the dashboard open?', 'error');
                return;
            }

            if (response && response.success) {
                this.showToast('Logic captured and refined successfully!', 'success');
                button.innerText = 'Forked ✓';
                button.style.background = '#059669';
                setTimeout(() => this.resetButton(button), 3000);
            } else {
                this.showToast(response?.error || 'Failed to refine logic.', 'error');
            }
        });
    }

    private resetButton(button: HTMLButtonElement) {
        button.innerText = 'Fork Logic';
        button.style.background = '#6366f1';
        button.style.opacity = '1';
        button.style.cursor = 'pointer';
        button.disabled = false;
    }

    private showToast(message: string, type: 'success' | 'error') {
        const toast = document.createElement('div');
        toast.className = 'getshareai-toast';
        toast.innerText = message;
        toast.style.cssText = `
            position: fixed; 
            bottom: 30px; 
            right: 30px; 
            padding: 12px 24px; 
            border-radius: 8px; 
            color: white; 
            z-index: 2147483647; 
            font-size: 13px;
            font-weight: 500;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4);
            animation: slideIn 0.3s ease-out;
            background: ${type === 'success' ? '#10a37f' : '#ef4444'};
        `;

        const style = document.createElement('style');
        style.innerHTML = `
            @keyframes slideIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.5s';
            setTimeout(() => toast.remove(), 500);
        }, 3500);
    }
}
