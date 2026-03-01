export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export class PatternMatcher {
    /**
     * Universal extractor that identifies chat patterns across major LLMs:
     * - ChatGPT (OpenAI)
     * - Claude (Anthropic)
     * - Gemini (Google)
     * - Perplexity
     * - Manus (Universal Agents)
     * - DeepSeek / Generic Open WebUI
     */
    public extractActiveChat(): ChatMessage[] {
        const messages: ChatMessage[] = [];
        const host = window.location.hostname.toLowerCase();

        // 1. Identify platform-specific markers
        const isChatGPT = host.includes('chatgpt.com');
        const isClaude = host.includes('claude.ai');
        const isGemini = host.includes('gemini.google.com');
        const isPerplexity = host.includes('perplexity.ai');
        const isManus = host.includes('manus.ai') || host.includes('manus-ai');

        // 2. Comprehensive selector list for major LLMs
        const selectors = [
            // ChatGPT
            '[data-message-author-role]', '[data-testid*="conversation-turn"]', '.group.w-full',
            // Claude
            '.font-claude', '.font-user', '.chat-message',
            // Gemini
            'div[id^="msg-"]', '.message-content', 'message-outer-container',
            // Perplexity
            '.message-container', '.prose',
            // Manus / Agentic UIs
            '[data-testid^="conversation-turn-"]', '.agent-message', '.user-message',
            // General / Open WebUI / DeepSeek
            '.markdown', 'div.whitespace-pre-wrap', '.chat-bubble', '.min-h-\\[20px\\]'
        ].join(', ');

        const turnNodes = Array.from(document.querySelectorAll(selectors));

        // Deduplicate and maintain hierarchical order
        const rootNodes = turnNodes.filter(node => {
            let parent = node.parentElement;
            while (parent) {
                if (turnNodes.includes(parent)) return false;
                parent = parent.parentElement;
            }
            return true;
        }).sort((a, b) => {
            return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_PRECEDING ? 1 : -1;
        });

        rootNodes.forEach((node) => {
            let role: 'user' | 'assistant' = 'user';

            // Role Detection Heuristics
            const roleAttr = node.getAttribute('data-message-author-role');
            const testId = (node.getAttribute('data-testid') || '').toLowerCase();
            const className = typeof node.className === 'string' ? node.className.toLowerCase() : '';

            // Assistant Detection
            if (
                roleAttr === 'assistant' ||
                testId.includes('assistant') ||
                testId.includes('bot') ||
                className.includes('assistant') ||
                className.includes('bot') ||
                className.includes('ai-') ||
                className.includes('font-claude') ||
                className.includes('markdown') ||
                (isGemini && node.querySelector('img[src*="sparkle"]')) ||
                (isPerplexity && node.querySelector('svg.fa-layers-text'))
            ) {
                role = 'assistant';
            }
            // User Detection
            else if (
                roleAttr === 'user' ||
                testId.includes('user') ||
                className.includes('user') ||
                className.includes('font-user') ||
                className.includes('whitespace-pre-wrap')
            ) {
                role = 'user';
            }
            // Fallback: Guess by structure (Bot usually has more complex elements like code/markdown)
            else if (node.querySelectorAll('pre, code, table, hr').length > 0) {
                role = 'assistant';
            }

            // Text content extraction with preservation of formatting
            let content = '';

            // Prioritize specific content inner-wrappers if they exist
            const innerContent = node.querySelector('.markdown, .message-content, .prose, .whitespace-pre-wrap') || node;

            const blocks = innerContent.querySelectorAll('p, pre, li, h1, h2, h3');
            if (blocks.length > 0) {
                blocks.forEach(block => {
                    const text = block.textContent?.trim() || '';
                    if (!text) return;

                    const tag = block.tagName.toLowerCase();
                    if (tag === 'pre') {
                        // Preserve code block markers
                        content += `\n\`\`\`\n${text}\n\`\`\`\n`;
                    } else if (tag === 'li') {
                        content += `- ${text}\n`;
                    } else if (tag.startsWith('h')) {
                        content += `\n### ${text}\n`;
                    } else {
                        content += `${text}\n`;
                    }
                });
            } else {
                content = innerContent.textContent?.trim() || '';
            }

            const finalContent = content.trim();

            if (finalContent.length > 2) {
                // Deduplicate consecutive identical messages
                if (messages.length === 0 || messages[messages.length - 1].content !== finalContent) {
                    messages.push({ role, content: finalContent });
                }
            }
        });

        // Massive Fallback: If no structured messages found, try to grab anything that looks like prose
        if (messages.length === 0) {
            const possibleProse = document.querySelectorAll('p, .prose');
            possibleProse.forEach(p => {
                const text = (p.textContent || '').trim();
                if (text.length > 50) {
                    // Alternating guess for raw extraction
                    const role = messages.length % 2 === 0 ? 'user' : 'assistant';
                    messages.push({ role, content: text });
                }
            });
        }

        return messages;
    }
}
