// background.js - Service Worker quản lý extension

let settings = {
    targetUrl: 'https://hoathinh3d.gg/hoang-vuc',
    interval: 10,
    enabled: false
};

let monitoringInterval = null;
let targetTabIds = new Set();

// Khởi tạo khi extension được cài đặt hoặc khởi động
chrome.runtime.onStartup.addListener(initialize);
chrome.runtime.onInstalled.addListener(initialize);

async function initialize() {
    console.log('HH3D Auto Attack Extension initialized');
    
    // Tải cài đặt từ storage
    await loadSettings();
    
    // Bắt đầu monitoring nếu enabled
    if (settings.enabled) {
        startMonitoring();
    }
}

// Tải cài đặt từ storage
async function loadSettings() {
    try {
        const result = await chrome.storage.local.get({
            targetUrl: 'https://hoathinh3d.gg/hoang-vuc',
            interval: 10,
            enabled: false
        });
        
        settings = result;
        console.log('Settings loaded:', settings);
    } catch (error) {
        console.error('Error loading settings:', error);
    }
}

// Lắng nghe messages từ popup và content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
        case 'updateSettings':
            updateSettings(message.settings);
            break;
        case 'log':
            // Forward log messages to popup if it's open
            broadcastToPopup(message);
            break;
        case 'attackResult':
            console.log('Attack result:', message.result);
            broadcastToPopup({
                action: 'log',
                text: message.result,
                type: message.success ? 'success' : 'warning'
            });
            break;
    }
});

// Cập nhật cài đặt
async function updateSettings(newSettings) {
    const wasEnabled = settings.enabled;
    settings = { ...newSettings };
    
    console.log('Settings updated:', settings);
    
    // Restart monitoring if settings changed
    if (wasEnabled !== settings.enabled) {
        if (settings.enabled) {
            startMonitoring();
        } else {
            stopMonitoring();
        }
    } else if (settings.enabled) {
        // Restart with new interval
        stopMonitoring();
        startMonitoring();
    }
}

// Bắt đầu monitoring tabs
function startMonitoring() {
    console.log('Starting tab monitoring...');
    
    // Clear existing interval
    if (monitoringInterval) {
        clearInterval(monitoringInterval);
    }
    
    // Monitor tabs every second to detect target URL
    monitoringInterval = setInterval(async () => {
        await checkAndInjectScript();
    }, 1000);
    
    broadcastToPopup({
        action: 'log',
        text: `Đã bắt đầu monitoring URL: ${settings.targetUrl}`,
        type: 'success'
    });
}

// Dừng monitoring
function stopMonitoring() {
    console.log('Stopping tab monitoring...');
    
    if (monitoringInterval) {
        clearInterval(monitoringInterval);
        monitoringInterval = null;
    }
    
    targetTabIds.clear();
    
    broadcastToPopup({
        action: 'log',
        text: 'Đã dừng monitoring',
        type: 'info'
    });
}

// Kiểm tra và inject script vào target tabs
async function checkAndInjectScript() {
    if (!settings.enabled) return;
    
    try {
        // Query all tabs matching the target URL pattern
        const tabs = await chrome.tabs.query({
            url: settings.targetUrl + '*'
        });
        
        const currentTargetTabIds = new Set();
        
        for (const tab of tabs) {
            currentTargetTabIds.add(tab.id);
            
            // Nếu tab mới, inject content script
            if (!targetTabIds.has(tab.id)) {
                console.log(`Found new target tab: ${tab.id} - ${tab.url}`);
                
                try {
                    // Inject content script
                    await chrome.scripting.executeScript({
                        target: { tabId: tab.id },
                        files: ['content.js']
                    });
                    
                    // Send settings to content script
                    chrome.tabs.sendMessage(tab.id, {
                        action: 'init',
                        settings: settings
                    });
                    
                    broadcastToPopup({
                        action: 'log',
                        text: `Đã inject script vào tab: ${tab.title}`,
                        type: 'success'
                    });
                    
                } catch (error) {
                    console.error(`Error injecting script to tab ${tab.id}:`, error);
                }
            }
        }
        
        // Cập nhật danh sách target tabs
        targetTabIds = currentTargetTabIds;
        
    } catch (error) {
        console.error('Error in checkAndInjectScript:', error);
    }
}

// Broadcast message to popup
function broadcastToPopup(message) {
    // Try to send to popup (it may not be open)
    chrome.runtime.sendMessage(message).catch(() => {
        // Popup is not open, ignore error
    });
}

// Xử lý khi tab được đóng
chrome.tabs.onRemoved.addListener((tabId) => {
    if (targetTabIds.has(tabId)) {
        targetTabIds.delete(tabId);
        console.log(`Target tab ${tabId} was closed`);
    }
});

// Xử lý khi tab được cập nhật (navigation)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete' && targetTabIds.has(tabId)) {
        // Tab was refreshed or navigated, may need to re-inject
        if (tab.url && tab.url.includes(settings.targetUrl)) {
            // Send settings again in case content script was reloaded
            setTimeout(() => {
                chrome.tabs.sendMessage(tabId, {
                    action: 'init',
                    settings: settings
                }).catch(() => {
                    // Content script may not be ready yet, ignore error
                });
            }, 1000);
        } else {
            // Tab navigated away from target URL
            targetTabIds.delete(tabId);
        }
    }
});