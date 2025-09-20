// Content script cho PHÚC LỢI ĐƯỜNG extension với Test Mode
console.log('🚀 PHÚC LỢI ĐƯỜNG Content script loaded');

// Configuration
const CONFIG = {
  COUNTDOWN_CHECK_INTERVAL: 10 * 60 * 1000, // 10 phút (production)
  TEST_MODE_INTERVAL: 30 * 1000, // 30 giây (test mode)
  COUNTDOWN_SELECTOR: '#countdown-timer',
  CHEST_SELECTORS: [
    '.chest-box[data-id="1"]',
    '.chest-box[data-id="2"]', 
    '.chest-box[data-id="3"]',
    '.chest-box[data-id="4"]'
  ],
  NOTIFICATION_DURATION: 5000
};

// Test Mode Detection
const isTestMode = () => {
  return localStorage.getItem('phucLoiDuong_testMode') === 'true' || 
         window.location.search.includes('test=true') ||
         window.location.hostname === 'localhost';
};

const getCheckInterval = () => {
  const interval = isTestMode() ? CONFIG.TEST_MODE_INTERVAL : CONFIG.COUNTDOWN_CHECK_INTERVAL;
  console.log(`⏰ Check interval: ${interval}ms (Test mode: ${isTestMode()})`);
  return interval;
};

// Test Mode Controls
const enableTestMode = () => {
  localStorage.setItem('phucLoiDuong_testMode', 'true');
  console.log('🧪 Test Mode ENABLED - Check interval: 30 giây');
  showNotification('🧪 Test Mode ENABLED - Kiểm tra mỗi 30 giây', 'info');
  location.reload();
};

const disableTestMode = () => {
  localStorage.removeItem('phucLoiDuong_testMode');
  console.log('🏭 Production Mode - Check interval: 10 phút');
  showNotification('🏭 Production Mode - Kiểm tra mỗi 10 phút', 'info');
  location.reload();
};

// Expose test controls to console
window.enableTestMode = enableTestMode;
window.disableTestMode = disableTestMode;
window.isTestMode = isTestMode;

// Tự động click rương khi vào trang phúc lợi đường
function autoAttendanceOnLoad() {
  const currentUrl = window.location.href;
  
  // Kiểm tra trang phúc lợi đường
  if (currentUrl.includes('hoathinh3d.lol/phuc-loi-duong') || 
      currentUrl.includes('mock-phucloiuong.html')) {
    console.log('🎁 Đã vào trang Phúc Lợi Đường, bắt đầu tự động kiểm tra countdown...');
    
    // Log current mode
    if (isTestMode()) {
      console.log('🧪 TEST MODE ACTIVE - Kiểm tra mỗi 30 giây');
      showNotification('🧪 TEST MODE - Kiểm tra mỗi 30 giây', 'warning', 3000);
    } else {
      console.log('🏭 Production mode - Kiểm tra mỗi 10 phút');
    }
    
    // Bắt đầu kiểm tra countdown
    startCountdownChecker();
  } else {
    console.log('📍 Content script loaded on:', currentUrl);
  }
}

// Hàm kiểm tra countdown và tự động click rương
function checkCountdownAndClickChest() {
  console.log('🔍 Đang kiểm tra countdown timer...');
  
  // Tìm countdown timer
  const countdownElement = document.querySelector(CONFIG.COUNTDOWN_SELECTOR);
  if (!countdownElement) {
    console.log('❌ Không tìm thấy countdown timer');
    showNotification('❌ Không tìm thấy countdown timer', 'error');
    return;
  }
  
  const countdownText = countdownElement.textContent.trim();
  console.log('⏰ Countdown hiện tại:', countdownText);
  
  // Cập nhật icon status
  chrome.runtime.sendMessage({
    type: 'updateIcon',
    status: 'checking'
  });
  
  // Kiểm tra nếu countdown = 00:00
  if (countdownText === '00:00') {
    console.log('🎯 Countdown = 00:00, bắt đầu tự động click rương!');
    showNotification('🎯 Countdown = 00:00, tự động click rương!', 'success');
    
    // Đợi 2 giây rồi click rương
    setTimeout(() => {
      autoClickTreasureChests();
    }, 2000);
  } else {
    console.log('⏳ Countdown chưa về 00:00, tiếp tục chờ...');
    const nextCheck = isTestMode() ? '30 giây' : '10 phút';
    showNotification(`⏳ Countdown: ${countdownText}, kiểm tra lại sau ${nextCheck}`, 'info');
  }
}

// Hàm tự động click tất cả rương theo thứ tự
function autoClickTreasureChests() {
  console.log('🗝️ Bắt đầu tự động click rương...');
  chrome.runtime.sendMessage({
    type: 'updateIcon',
    status: 'found'
  });
  
  let clickCount = 0;
  
  CONFIG.CHEST_SELECTORS.forEach((selector, index) => {
    setTimeout(() => {
      const chestElement = document.querySelector(selector);
      if (chestElement && !chestElement.classList.contains('opened')) {
        console.log(`📦 Click rương ${index + 1}:`, selector);
        chestElement.click();
        clickCount++;
        
        if (clickCount === 1) {
          showNotification(`🗝️ Đã click rương ${index + 1}`, 'success');
        }
      } else {
        console.log(`⚠️ Rương ${index + 1} đã mở hoặc không tìm thấy`);
      }
    }, index * 1000); // Delay 1 giây giữa mỗi click
  });
  
  // Sau khi click xong, đợi 5 giây rồi kiểm tra lại countdown
  setTimeout(() => {
    console.log('🔄 Kiểm tra lại countdown sau khi click rương...');
    checkCountdownAndClickChest();
  }, CONFIG.CHEST_SELECTORS.length * 1000 + 5000);
}

// Hàm bắt đầu kiểm tra countdown với interval động
function startCountdownChecker() {
  const interval = getCheckInterval();
  
  console.log('🔄 Bắt đầu kiểm tra countdown...');
  const modeText = isTestMode() ? 'TEST MODE - mỗi 30 giây' : 'mỗi 10 phút';
  showNotification(`🤖 Extension đã bắt đầu kiểm tra countdown tự động ${modeText}`, 'info');
  
  // Kiểm tra ngay lập tức
  setTimeout(() => {
    checkCountdownAndClickChest();
  }, 3000); // Đợi 3 giây để trang load hoàn toàn
  
  // Thiết lập interval động
  const checkInterval = setInterval(() => {
    // Kiểm tra xem tab có bị đóng không
    if (document.hidden || !document.hasFocus()) {
      console.log('📱 Tab không active, nhưng vẫn tiếp tục kiểm tra countdown...');
    }
    
    // Vẫn tiếp tục kiểm tra ngay cả khi tab không active
    checkCountdownAndClickChest();
  }, interval);
  
  // Lưu interval ID để có thể clear sau này
  window.countdownCheckerInterval = checkInterval;
  
  console.log(`⏰ Đã thiết lập kiểm tra tự động ${modeText} (hoạt động ngay cả khi tab không active)`);
  
  // Lắng nghe sự kiện visibility change để log trạng thái
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      console.log('👁️ Tab đã bị ẩn, nhưng extension vẫn hoạt động trong nền');
    } else {
      console.log('👁️ Tab đã được hiển thị lại, extension tiếp tục hoạt động');
    }
  });
}

// Hàm hiển thị notification
function showNotification(message, type = 'info', duration = CONFIG.NOTIFICATION_DURATION) {
  console.log(`📢 ${type.toUpperCase()}: ${message}`);
  
  // Tạo notification element
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    padding: 15px 20px;
    border-radius: 8px;
    color: white;
    font-weight: bold;
    font-size: 14px;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    animation: slideIn 0.3s ease-out;
  `;
  
  // Màu sắc theo type
  const colors = {
    success: '#4CAF50',
    error: '#f44336',
    warning: '#ff9800',
    info: '#2196F3'
  };
  
  notification.style.backgroundColor = colors[type] || colors.info;
  notification.textContent = message;
  
  // Thêm CSS animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
  
  document.body.appendChild(notification);
  
  // Tự động ẩn sau duration
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, duration);
}

// Test functions for debugging
window.testFunctions = {
  checkCountdown: checkCountdownAndClickChest,
  clickChests: autoClickTreasureChests,
  showNotification: showNotification,
  getCurrentCountdown: () => {
    const element = document.querySelector(CONFIG.COUNTDOWN_SELECTOR);
    return element ? element.textContent.trim() : 'Not found';
  },
  simulateCountdownZero: () => {
    const element = document.querySelector(CONFIG.COUNTDOWN_SELECTOR);
    if (element) {
      element.textContent = '00:00';
      console.log('🧪 Simulated countdown = 00:00');
      showNotification('🧪 Đã set countdown = 00:00 để test', 'warning');
    }
  }
};

// Lắng nghe message từ background hoặc popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Message received in content script:', message);
  
  try {
    switch(message.type) {
      case 'ping':
        console.log('🏓 Ping received from popup');
        sendResponse({status: 'pong', ready: true});
        break;
        
      case 'pageReady':
        console.log('📄 Page ready signal received');
        sendResponse({status: 'Page ready acknowledged'});
        break;
        
      case 'manualCheck':
        console.log('🔍 Manual check triggered');
        checkCountdownAndClickChest();
        sendResponse({status: 'Check completed'});
        break;
        
      case 'enableTestMode':
        localStorage.setItem('phucLoiDuong_testMode', 'true');
        console.log('🧪 Test Mode ENABLED via message');
        showNotification('🧪 Test Mode ENABLED - Reload trang để áp dụng', 'warning');
        sendResponse({status: 'Test mode enabled', isTestMode: true});
        break;
        
      case 'disableTestMode':
        localStorage.removeItem('phucLoiDuong_testMode');
        console.log('🏭 Production Mode ENABLED via message');
        showNotification('🏭 Production Mode - Reload trang để áp dụng', 'info');
        sendResponse({status: 'Production mode enabled', isTestMode: false});
        break;
        
      case 'getTestModeStatus':
        const currentTestMode = isTestMode();
        console.log('📊 Test mode status requested:', currentTestMode);
        sendResponse({isTestMode: currentTestMode, status: 'Status retrieved'});
        break;
        
      case 'simulateCountdown':
        const countdownElement = document.querySelector('#countdown-timer');
        if (countdownElement) {
          countdownElement.textContent = '00:00';
          console.log('🧪 Simulated countdown = 00:00');
          showNotification('🧪 Đã set countdown = 00:00 để test', 'warning');
          sendResponse({status: 'Countdown simulated successfully'});
        } else {
          console.log('❌ Countdown element not found');
          sendResponse({status: 'Countdown element not found', error: true});
        }
        break;
        
      case 'clickAllChests':
        console.log('📦 Manual chest click triggered');
        autoClickTreasureChests();
        sendResponse({status: 'All chests clicked'});
        break;
        
      default:
        console.log('❓ Unknown message type:', message.type);
        sendResponse({status: 'Unknown message type', error: true});
    }
  } catch (error) {
    console.error('❌ Error handling message:', error);
    sendResponse({status: 'Error occurred', error: error.message});
  }
  
  return true; // Keep message channel open for async response
});

// Khởi động khi DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoAttendanceOnLoad);
} else {
  autoAttendanceOnLoad();
}

console.log('✅ Content script initialized');
console.log('🧪 Test Mode Commands:');
console.log('  - enableTestMode()     // Enable 30s interval');
console.log('  - disableTestMode()    // Enable 10min interval');
console.log('  - testFunctions.*      // Various test functions');
