import { RefinementService } from './RefinementService';

const refinementService = new RefinementService();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // Standard handler for forking logic from the content script
    if (request.type === 'FORK_LOGIC') {
        const { content, url } = request.payload;

        refinementService.refineAndPublish(content, url)
            .then((result) => {
                console.log('Successfully refined and published logic:', result);
                sendResponse({ success: true, chunkId: result.chunkId });
            })
            .catch((error) => {
                console.error('Error in FORK_LOGIC pipeline:', error);
                sendResponse({ success: false, error: error.message });
            });

        // Return true to indicate asynchronous response
        return true;
    }

    // Keep legacy types for compatibility if needed, but direct them to the new pipeline
    if (request.type === 'SCRUB_CHAT' || request.type === 'ANALYZE_CHAT' || request.type === 'PUBLISH_CHAT') {
        console.warn(`Legacy message type ${request.type} received. Redirecting to FORK_LOGIC pipeline.`);
        const { content, url } = request.payload;
        refinementService.refineAndPublish(content, url)
            .then(res => sendResponse({ success: true, ...res }))
            .catch(err => sendResponse({ success: false, error: err.message }));
        return true;
    }
});
