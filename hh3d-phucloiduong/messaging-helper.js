// Helper functions để xử lý chrome extension messaging errors
console.log('🛠️ Extension messaging helper loaded');

// Wrapper function để gửi message an toàn
function safeMessageSend(tabId, message, callback, retries = 3) {
    chrome.tabs.sendMessage(tabId, message, function(response) {
        if (chrome.runtime.lastError) {
            console.log(`❌ Message error: ${chrome.runtime.lastError.message}`);
            
            if (retries > 0 && chrome.runtime.lastError.message.includes('Could not establish connection')) {
                console.log(`🔄 Retrying... (${4 - retries}/3)`);
                setTimeout(() => {
                    safeMessageSend(tabId, message, callback, retries - 1);
                }, 1000);
                return;
            }
            
            // Call callback with error info
            if (callback) callback(null, chrome.runtime.lastError);
            return;
        }
        
        // Success
        if (callback) callback(response, null);
    });
}

// Check if content script is ready
function checkContentScriptReady(tabId, callback) {
    chrome.tabs.sendMessage(tabId, {type: 'ping'}, function(response) {
        const isReady = !chrome.runtime.lastError && response && response.ready;
        callback(isReady);
    });
}

// Inject content script if not present
async function ensureContentScript(tabId) {
    return new Promise((resolve, reject) => {
        checkContentScriptReady(tabId, (isReady) => {
            if (isReady) {
                console.log('✅ Content script already ready');
                resolve(true);
                return;
            }
            
            console.log('📥 Injecting content script...');
            chrome.scripting.executeScript({
                target: { tabId: tabId },
                files: ['config.js', 'content.js']
            }).then(() => {
                console.log('✅ Content script injected');
                // Wait a bit for script to initialize
                setTimeout(() => resolve(true), 1500);
            }).catch((error) => {
                console.error('❌ Failed to inject:', error);
                reject(error);
            });
        });
    });
}

// Export functions
window.extensionHelper = {
    safeMessageSend,
    checkContentScriptReady,
    ensureContentScript
};
