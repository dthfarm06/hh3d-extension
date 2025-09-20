// Phúc Lợi Đường Extension - Background Service Worker (Simplified)
console.log('🚀 Background service worker started for Phúc Lợi Đường Extension');

// Lắng nghe khi extension được cài đặt hoặc khởi động
chrome.runtime.onInstalled.addListener(function() {
  console.log('📦 Extension installed/updated');
  updateIcon('inactive');
});

chrome.runtime.onStartup.addListener(function() {
  console.log('🔄 Extension startup');
  updateIcon('inactive');
});

// Lắng nghe tin nhắn từ content script hoặc popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Message received in background:', message);
  
  switch(message.type) {
    case 'updateIcon':
      updateIcon(message.status);
      break;
    case 'extensionStatus':
      sendResponse({status: 'Extension đang hoạt động trong nền'});
      break;
    case 'tabActivity':
      // Log tab activity để debug
      console.log('📱 Tab activity:', message.data);
      break;
  }
  
  return true; // Giữ kênh message mở cho async response
});

// Lắng nghe khi tab được kích hoạt
chrome.tabs.onActivated.addListener(function(activeInfo) {
  chrome.tabs.get(activeInfo.tabId, function(tab) {
    if (tab.url && tab.url.includes('phuc-loi-duong')) {
      console.log('🎯 Phúc Lợi Đường tab activated:', tab.url);
      updateIcon('active');
    }
  });
});

// Lắng nghe khi URL tab thay đổi
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('phuc-loi-duong')) {
    console.log('🔄 Phúc Lợi Đường page loaded:', tab.url);
    updateIcon('active');
    
    // Gửi signal cho content script để bắt đầu
    chrome.tabs.sendMessage(tabId, {type: 'pageReady'}).catch(() => {
      // Ignore error nếu content script chưa ready
    });
  }
});

// Hàm cập nhật icon
function updateIcon(status) {
  let iconPath, title;
  
  switch(status) {
    case 'active':
      iconPath = 'images/icon16.png';
      title = 'PHÚC LỢI ĐƯỜNG - Đang hoạt động';
      break;
    case 'checking':
      iconPath = 'images/icon16.png';
      title = 'PHÚC LỢI ĐƯỜNG - Đang kiểm tra...';
      break;
    case 'found':
      iconPath = 'images/icon16.png';
      title = 'PHÚC LỢI ĐƯỜNG - Đã tìm thấy rương!';
      break;
    default:
      iconPath = 'images/icon16.png';
      title = 'PHÚC LỢI ĐƯỜNG - Chờ kích hoạt';
  }
  
  chrome.action.setIcon({path: iconPath});
  chrome.action.setTitle({title: title});
}

// Đảm bảo extension hoạt động ngay cả khi không có tab active
chrome.runtime.onConnect.addListener(function(port) {
  console.log('🔗 Port connected:', port.name);
  port.onDisconnect.addListener(function() {
    console.log('🔌 Port disconnected:', port.name);
  });
});

console.log('✅ Background service worker ready - Extension có thể hoạt động ngay cả khi tab không active');
