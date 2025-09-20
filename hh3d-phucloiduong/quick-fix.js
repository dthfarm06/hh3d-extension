// Quick Fix cho lỗi "Could not establish connection"
console.log('🛠️ Quick Fix Script loaded');

// Override chrome.runtime.sendMessage để tránh lỗi
const originalSendMessage = chrome.runtime.sendMessage;
chrome.runtime.sendMessage = function(message, callback) {
    try {
        originalSendMessage.call(this, message, function(response) {
            if (chrome.runtime.lastError) {
                console.log('⚠️ Runtime error caught:', chrome.runtime.lastError.message);
                if (callback) callback(null);
                return;
            }
            if (callback) callback(response);
        });
    } catch (error) {
        console.log('⚠️ SendMessage error caught:', error);
        if (callback) callback(null);
    }
};

// Override chrome.tabs.sendMessage để tránh lỗi
const originalTabsSendMessage = chrome.tabs.sendMessage;
chrome.tabs.sendMessage = function(tabId, message, callback) {
    try {
        originalTabsSendMessage.call(this, tabId, message, function(response) {
            if (chrome.runtime.lastError) {
                console.log('⚠️ Tabs sendMessage error caught:', chrome.runtime.lastError.message);
                if (callback) callback(null);
                return;
            }
            if (callback) callback(response);
        });
    } catch (error) {
        console.log('⚠️ Tabs sendMessage error caught:', error);
        if (callback) callback(null);
    }
};

console.log('✅ Quick fix applied - chrome messaging errors sẽ được catch');
