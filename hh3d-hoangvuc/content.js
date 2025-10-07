// content.js - Script chạy trên trang web để tự động click attack button

let settings = {
    targetUrl: 'https://hoathinh3d.gg/hoang-vuc',
    interval: 600,
    enabled: false
};

let attackInterval = null;
let isInitialized = false;
let lastLogTime = 0;

// Initialize content script
function initialize(newSettings) {
    if (isInitialized) {
        console.log('Content script already initialized, updating settings...');
        settings = { ...newSettings };
        restartAttackLoop();
        return;
    }

    console.log('HH3D Auto Attack Content Script initialized');
    console.log('Current URL:', window.location.href);
    
    settings = { ...newSettings };
    isInitialized = true;
    
    // Start attack loop if enabled
    if (settings.enabled) {
        startAttackLoop();
    }
    
    logToExtension('Content script đã khởi tạo thành công', 'success');
}

// Bắt đầu vòng lặp attack
function startAttackLoop() {
    console.log('Starting attack loop with interval:', settings.interval + 's');
    
    if (attackInterval) {
        clearInterval(attackInterval);
    }
    
    // Run immediately once
    checkAndAttack();
    
    // Then run every X seconds
    attackInterval = setInterval(() => {
        checkAndAttack();
    }, settings.interval * 1000);
    
    logToExtension(`Đã bắt đầu auto attack (${settings.interval}s interval)`, 'success');
}

// Dừng vòng lặp attack
function stopAttackLoop() {
    console.log('Stopping attack loop');
    
    if (attackInterval) {
        clearInterval(attackInterval);
        attackInterval = null;
    }
    
    logToExtension('Đã dừng auto attack', 'info');
}

// Restart attack loop
function restartAttackLoop() {
    stopAttackLoop();
    if (settings.enabled) {
        startAttackLoop();
    }
}

// Kiểm tra và thực hiện attack
function checkAndAttack() {
    try {
        // Tìm popup boss-damage-screen
        const bossPopup = document.getElementById('boss-damage-screen');
        
        if (!bossPopup) {
            logToExtension('Không tìm thấy popup boss-damage-screen', 'warning', true);
            return;
        }
        
        // Kiểm tra style display
        const displayStyle = bossPopup.style.display;
        console.log('Boss popup display style:', displayStyle);
        
        if (displayStyle === 'none') {
            logToExtension('Boss popup đang ẩn (display: none)', 'info', true);
            return;
        }
        
        if (displayStyle !== 'block') {
            logToExtension(`Boss popup có display: "${displayStyle}" (không phải block)`, 'warning', true);
            return;
        }
        
        // Popup đang hiển thị, tìm nút attack
        const attackButton = bossPopup.querySelector('button.attack-button[onclick="attackBoss()"]');
        
        if (!attackButton) {
            logToExtension('Không tìm thấy nút attack trong popup', 'warning');
            return;
        }
        
        // Kiểm tra xem button có bị disable không
        if (attackButton.disabled) {
            logToExtension('Nút attack đang bị disable', 'warning', true);
            return;
        }
        
        // Click nút attack
        console.log('Clicking attack button...');
        attackButton.click();
        
        logToExtension('✅ Đã click nút tấn công boss!', 'success');
        
        // Gửi kết quả về background script
        chrome.runtime.sendMessage({
            action: 'attackResult',
            result: 'Đã tấn công boss thành công',
            success: true
        });
        
    } catch (error) {
        console.error('Error in checkAndAttack:', error);
        logToExtension('Lỗi khi kiểm tra/attack: ' + error.message, 'error');
        
        chrome.runtime.sendMessage({
            action: 'attackResult',
            result: 'Lỗi: ' + error.message,
            success: false
        });
    }
}

// Test function
function testExtension() {
    logToExtension('🧪 Đang test extension...', 'info');
    
    try {
        const bossPopup = document.getElementById('boss-damage-screen');
        
        if (!bossPopup) {
            return {
                success: false,
                message: 'Không tìm thấy popup boss-damage-screen trên trang này'
            };
        }
        
        const displayStyle = bossPopup.style.display;
        let message = `Tìm thấy popup boss-damage-screen với display: "${displayStyle}"`;
        
        if (displayStyle === 'block') {
            const attackButton = bossPopup.querySelector('button.attack-button[onclick="attackBoss()"]');
            if (attackButton) {
                message += '. Tìm thấy nút attack, sẵn sàng hoạt động!';
            } else {
                message += '. KHÔNG tìm thấy nút attack!';
            }
        }
        
        return {
            success: true,
            message: message
        };
        
    } catch (error) {
        return {
            success: false,
            message: 'Lỗi test: ' + error.message
        };
    }
}

// Gửi log về extension (với throttling để tránh spam)
function logToExtension(message, type = 'info', throttle = false) {
    const now = Date.now();
    
    // Throttle similar messages
    if (throttle && now - lastLogTime < 30000) { // 30 seconds
        return;
    }
    
    if (throttle) {
        lastLogTime = now;
    }
    
    console.log(`[HH3D Auto Attack] ${message}`);
    
    chrome.runtime.sendMessage({
        action: 'log',
        text: message,
        type: type
    }).catch(() => {
        // Background script may not be ready, ignore error
    });
}

// Lắng nghe messages từ background script và popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
        case 'init':
            initialize(message.settings);
            sendResponse({ success: true });
            break;
            
        case 'updateSettings':
            settings = { ...message.settings };
            restartAttackLoop();
            sendResponse({ success: true });
            break;
            
        case 'test':
            const result = testExtension();
            sendResponse(result);
            break;
            
        case 'forceAttack':
            checkAndAttack();
            sendResponse({ success: true });
            break;
            
        default:
            console.log('Unknown message action:', message.action);
    }
});

// Cleanup khi page unload
window.addEventListener('beforeunload', () => {
    if (attackInterval) {
        clearInterval(attackInterval);
    }
});

// Auto-initialize nếu settings đã có sẵn (fallback)
setTimeout(() => {
    if (!isInitialized) {
        console.log('Auto-initializing content script...');
        // Use default settings if not initialized by background script
        initialize(settings);
    }
}, 2000);