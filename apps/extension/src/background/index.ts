import { RefinementService } from './RefinementService';

const refinementService = new RefinementService();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'SCRUB_CHAT') {
        const { content } = request.payload;

        refinementService.scrubChunk(content)
            .then((scrubResult) => {
                console.log('Successfully scrubbed chunk:', scrubResult);
                sendResponse({ success: true, scrubResult });
            })
            .catch((error) => {
                console.error('Error scrubbing chunk:', error);
                sendResponse({ success: false, error: error.message });
            });

        return true;
    }

    if (request.type === 'ANALYZE_CHAT') {
        const { content, url } = request.payload;

        refinementService.analyzeChunk(content, url)
            .then((analysis) => {
                console.log('Successfully analyzed chunk:', analysis);
                sendResponse({ success: true, analysis });
            })
            .catch((error) => {
                console.error('Error analyzing chunk:', error);
                sendResponse({ success: false, error: error.message });
            });

        return true;
    }

    if (request.type === 'PUBLISH_CHAT') {
        const { analysis, url } = request.payload;

        refinementService.publishChunk(analysis, url)
            .then((chunkId) => {
                console.log('Successfully published chunk:', chunkId);
                sendResponse({ success: true, chunkId });
            })
            .catch((error) => {
                console.error('Error publishing chunk:', error);
                sendResponse({ success: false, error: error.message });
            });

        return true;
    }
});
