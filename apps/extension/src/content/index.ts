import { InjectionService } from './InjectionService';

const injectionService = new InjectionService();

// Observe the DOM for new messages being added
const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            // Small delay to allow the DOM to fully render
            setTimeout(() => {
                injectionService.injectForkButtons();
            }, 500);
        }
    }
});

// Initial injection
setTimeout(() => {
    injectionService.injectForkButtons();
}, 1000);

// Start observing the chat container (generic selector, adjust based on target site)
observer.observe(document.body, { childList: true, subtree: true });
