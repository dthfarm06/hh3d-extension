// HH3D Khoang Mach Auto Extension - Background Script
console.log('[HH3D Extension] Background script loaded');

// Khởi tạo storage với default values
chrome.runtime.onInstalled.addListener(async () => {
  console.log('[HH3D Extension] Extension installed, setting up default storage...');
  
  // Tạo unique profile ID cho profile này
  const result = await chrome.storage.local.get(['profileId']);
  let profileId = result.profileId;
  
  if (!profileId) {
    profileId = 'Profile_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    await chrome.storage.local.set({ profileId: profileId });
    console.log(`[HH3D Extension] 🆔 Created Profile ID: ${profileId}`);
  }
  
  chrome.storage.sync.set({
    targetUrl: '',
    isEnabled: true,
    lastActivity: Date.now()
  }, () => {
    console.log(`[HH3D Extension] Default storage set up for Profile: ${profileId}`);
  });
});

// Theo dõi tab changes
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    console.log('[HH3D Extension] Tab activated:', tab.url);
    
    // Cập nhật last activity
    chrome.storage.sync.set({
      lastActivity: Date.now(),
      currentUrl: tab.url
    });
    
  } catch (error) {
    console.error('[HH3D Extension] Error in tab activation handler:', error);
  }
});

// Theo dõi URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    console.log('[HH3D Extension] Tab updated:', tab.url);
    
    // Cập nhật current URL
    chrome.storage.sync.set({
      currentUrl: tab.url,
      lastActivity: Date.now()
    });
  }
});

// Handle messages from content script và popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[HH3D Extension] Background received message:', request);
  
  if (request.action === 'getStatus') {
    chrome.storage.sync.get(['targetUrl', 'isEnabled', 'lastActivity'], (result) => {
      sendResponse({
        targetUrl: result.targetUrl || '',
        isEnabled: result.isEnabled !== false,
        lastActivity: result.lastActivity || 0
      });
    });
    return true; // Để giữ sendResponse channel mở
    
  } else if (request.action === 'updateTargetUrl') {
    chrome.storage.sync.set({
      targetUrl: request.url,
      lastActivity: Date.now()
    }, () => {
      console.log('[HH3D Extension] Target URL updated to:', request.url);
      sendResponse({ success: true });
    });
    return true;
    
  } else if (request.action === 'toggleEnabled') {
    chrome.storage.sync.set({
      isEnabled: request.enabled,
      lastActivity: Date.now()
    }, () => {
      console.log('[HH3D Extension] Extension enabled status:', request.enabled);
      sendResponse({ success: true });
    });
    return true;
    
  } else if (request.action === 'playSound') {
    // Không cần xử lý ở background trong Manifest V3
    sendResponse({ success: true });
    
  } else if (request.action === 'log') {
    console.log('[HH3D Extension] Content log:', request.message);
    sendResponse({ success: true });
  }
});

// Cleanup và maintenance
setInterval(() => {
  chrome.storage.sync.get(['lastActivity'], (result) => {
    const now = Date.now();
    const lastActivity = result.lastActivity || 0;
    const timeSinceLastActivity = now - lastActivity;
    
    // Log status mỗi 5 phút
    if (timeSinceLastActivity > 5 * 60 * 1000) {
      console.log('[HH3D Extension] Background maintenance check - inactive for:', Math.round(timeSinceLastActivity / 1000), 'seconds');
    }
  });
}, 5 * 60 * 1000); // 5 phút

console.log('[HH3D Extension] Background script initialized successfully');