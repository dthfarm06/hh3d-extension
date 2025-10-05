// background.js - Service Worker xử lý logic chính
let isActive = false;
let targetUrl = '';
let currentTimer = null;
let timeRemaining = 0;
let lastChest = '';

// Danh sách các rương theo thứ tự ưu tiên
const CHEST_PRIORITY = [
    { name: 'pham-gioi-close.png', label: 'Phàm Giới', waitTime: 600 }, // 10 phút
    { name: 'thien-co-close.png', label: 'Thiên Cơ', waitTime: 600 }, // 10 phút
    { name: 'dia-nguyen-close.png', label: 'Địa Nguyên', waitTime: 600 }, // 10 phút
    { name: 'chi-ton-close.png', label: 'Chí Tôn', waitTime: 0 } // Kết thúc
];

// Khởi tạo extension
chrome.runtime.onInstalled.addListener(() => {
    console.log('HH3D Auto Chest Extension installed');
});

// Lắng nghe message từ popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
        case 'start':
            startAutoChest(message.targetUrl);
            sendResponse({ success: true });
            break;
        case 'stop':
            stopAutoChest();
            sendResponse({ success: true });
            break;
        case 'runNow':
            runNow();
            sendResponse({ success: true });
            break;
        case 'getStatus':
            sendResponse({
                isActive: isActive,
                timeRemaining: timeRemaining,
                lastChest: lastChest
            });
            break;
    }
    return true;
});

// Bắt đầu auto chest
async function startAutoChest(url) {
    targetUrl = url;
    isActive = true;
    
    // Lưu trạng thái
    await chrome.storage.sync.set({ 
        isActive: true, 
        targetUrl: url 
    });
    
    // Chạy ngay lần đầu
    await runChestCheck();
    
    // Thông báo popup
    notifyPopup();
}

// Dừng auto chest
async function stopAutoChest() {
    isActive = false;
    clearTimer();
    
    // Xóa alarm nếu có
    chrome.alarms.clear('chestCheck');
    
    // Lưu trạng thái
    await chrome.storage.sync.set({ isActive: false });
    
    // Thông báo popup
    notifyPopup();
}

// Chạy ngay
async function runNow() {
    if (!isActive) return;
    
    clearTimer();
    await runChestCheck();
}

// Chạy kiểm tra rương
async function runChestCheck() {
    if (!isActive) return;
    
    console.log('🔍 Bắt đầu kiểm tra rương...', new Date().toLocaleTimeString());
    
    try {
        // Tìm tab có URL phù hợp
        const tabs = await chrome.tabs.query({});
        console.log('📋 Tìm thấy', tabs.length, 'tabs đang mở');
        
        const targetTab = tabs.find(tab => 
            tab.url && tab.url.includes(new URL(targetUrl).hostname)
        );
        
        if (!targetTab) {
            console.log('❌ Không tìm thấy tab với URL:', targetUrl);
            console.log('📝 Các tab hiện tại:', tabs.map(t => t.url));
            // Thử lại sau 1 phút
            scheduleNextCheck(60);
            return;
        }
        
        console.log('✅ Tìm thấy tab phù hợp:', targetTab.url, '(Tab ID:', targetTab.id, ')');
        
        // Inject content script và chạy kiểm tra
        console.log('💉 Đang inject script và kiểm tra rương...');
        const results = await chrome.scripting.executeScript({
            target: { tabId: targetTab.id },
            func: checkForChests,
            args: [CHEST_PRIORITY]
        });
        
        console.log('📊 Kết quả từ script:', results);
        
        if (results && results[0] && results[0].result) {
            const result = results[0].result;
            console.log('🎯 Chi tiết kết quả:', result);
            
            if (result.found) {
                console.log('🎉 Tìm thấy rương:', result.chestLabel, '(' + result.chestName + ')');
                lastChest = result.chestLabel;
                await chrome.storage.sync.set({ lastChest: lastChest });
                
                // Click vào rương
                console.log('👆 Đang thực hiện click vào rương...');
                const clickResults = await chrome.scripting.executeScript({
                    target: { tabId: targetTab.id },
                    func: clickChest,
                    args: [result.chestName]
                });
                
                console.log('🖱️ Kết quả click:', clickResults);
                
                // Xử lý sau khi click
                if (result.waitTime > 0) {
                    console.log('⏳ Đợi', result.waitTime, 'giây trước khi kiểm tra tiếp...');
                    // Đợi và tiếp tục
                    scheduleNextCheck(result.waitTime);
                } else {
                    // Kết thúc (rương Chí Tôn)
                    console.log('🏆 Đã hoàn thành! Tìm thấy rương Chí Tôn.');
                    await stopAutoChest();
                }
            } else {
                console.log('❌ Không tìm thấy rương nào cần mở');
                console.log('🔄 Thử lại sau 1 phút...');
                // Không tìm thấy rương nào, thử lại sau 1 phút
                scheduleNextCheck(60);
            }
        } else {
            console.log('⚠️ Không nhận được kết quả từ script');
            scheduleNextCheck(60);
        }
        
    } catch (error) {
        console.error('Lỗi khi kiểm tra rương:', error);
        // Thử lại sau 1 phút
        scheduleNextCheck(60);
    }
    
    notifyPopup();
}

// Lên lịch kiểm tra tiếp theo
function scheduleNextCheck(seconds) {
    clearTimer();
    timeRemaining = seconds;
    
    console.log('⏰ Lên lịch kiểm tra tiếp theo sau', seconds, 'giây');
    
    currentTimer = setInterval(() => {
        timeRemaining--;
        
        // Log mỗi phút
        if (timeRemaining % 60 === 0) {
            console.log('⏳ Còn lại', Math.floor(timeRemaining / 60), 'phút');
        }
        
        notifyPopup();
        
        if (timeRemaining <= 0) {
            console.log('🔄 Hết thời gian chờ, bắt đầu kiểm tra lại...');
            clearTimer();
            runChestCheck();
        }
    }, 1000);
}

// Xóa timer
function clearTimer() {
    if (currentTimer) {
        clearInterval(currentTimer);
        currentTimer = null;
    }
    timeRemaining = 0;
}

// Thông báo popup về thay đổi trạng thái
function notifyPopup() {
    chrome.runtime.sendMessage({
        type: 'statusUpdate',
        isActive: isActive,
        timeRemaining: timeRemaining,
        lastChest: lastChest
    }).catch(() => {
        // Popup có thể đã đóng, bỏ qua lỗi
    });
}

// Function được inject vào trang web để kiểm tra rương
function checkForChests(chestPriority) {
    console.log('🔍 [Content] Bắt đầu tìm kiếm rương trên trang:', window.location.href);
    console.log('🎯 [Content] Danh sách rương cần tìm:', chestPriority.map(c => c.name));
    
    // Kiểm tra container trước
    const chestContainer = document.querySelector('.chest-progress-container');
    if (!chestContainer) {
        console.log('❌ [Content] Không tìm thấy .chest-progress-container');
    } else {
        console.log('✅ [Content] Tìm thấy container rương');
    }
    
    // Đếm tổng số ảnh trên trang
    const allImages = document.querySelectorAll('img');
    console.log('🖼️ [Content] Tổng số ảnh trên trang:', allImages.length);
    
    // Log tất cả src của ảnh để debug
    const imageSrcs = Array.from(allImages).map(img => img.src).filter(src => src);
    console.log('📝 [Content] Danh sách src ảnh:', imageSrcs);
    
    // Tìm kiếm các ảnh theo thứ tự ưu tiên
    for (const chest of chestPriority) {
        console.log('🔍 [Content] Đang tìm:', chest.name);
        
        for (const img of allImages) {
            if (img.src && img.src.includes(chest.name)) {
                console.log('🎉 [Content] Tìm thấy rương:', chest.name, 'tại:', img.src);
                
                // Kiểm tra container của ảnh
                const chestBox = img.closest('.chest-box');
                console.log('📦 [Content] Chest box container:', chestBox ? chestBox.className : 'không có');
                
                return {
                    found: true,
                    chestName: chest.name,
                    chestLabel: chest.label,
                    waitTime: chest.waitTime,
                    imageSrc: img.src,
                    hasChestBox: !!chestBox,
                    chestBoxClasses: chestBox ? chestBox.className : ''
                };
            }
        }
    }
    
    console.log('❌ [Content] Không tìm thấy rương nào cần mở');
    return { found: false };
}

// Function được inject để click vào rương
function clickChest(chestName) {
    console.log('👆 [Content] Bắt đầu click vào rương:', chestName);
    
    const images = document.querySelectorAll('img');
    console.log('🖼️ [Content] Đang tìm trong', images.length, 'ảnh');
    
    for (const img of images) {
        if (img.src && img.src.includes(chestName)) {
            console.log('🎯 [Content] Tìm thấy ảnh rương:', img.src);
            
            // Thử click vào ảnh trực tiếp
            console.log('🖱️ [Content] Click trực tiếp vào ảnh...');
            img.click();
            
            // Thử click vào parent element
            if (img.parentElement) {
                console.log('🖱️ [Content] Click vào parent element:', img.parentElement.tagName, img.parentElement.className);
                img.parentElement.click();
            }
            
            // Thử tìm chest-box container
            let container = img.closest('.chest-box');
            if (container) {
                console.log('🖱️ [Content] Click vào chest-box container:', container.className);
                container.click();
                
                // Thử dispatch mouse events
                const mouseEvents = ['mousedown', 'mouseup', 'click'];
                mouseEvents.forEach(eventType => {
                    const event = new MouseEvent(eventType, {
                        view: window,
                        bubbles: true,
                        cancelable: true
                    });
                    container.dispatchEvent(event);
                    console.log('📡 [Content] Dispatched', eventType, 'event');
                });
            } else {
                console.log('⚠️ [Content] Không tìm thấy .chest-box container');
            }
            
            console.log('✅ [Content] Hoàn thành click vào rương:', chestName);
            return { success: true, imageSrc: img.src, hasContainer: !!container };
        }
    }
    
    console.log('❌ [Content] Không tìm thấy ảnh để click:', chestName);
    return { success: false };
}

// Khôi phục trạng thái khi extension restart
chrome.runtime.onStartup.addListener(async () => {
    const result = await chrome.storage.sync.get(['isActive', 'targetUrl', 'lastChest']);
    
    if (result.isActive && result.targetUrl) {
        isActive = result.isActive;
        targetUrl = result.targetUrl;
        lastChest = result.lastChest || '';
        
        // Chạy kiểm tra sau 5 giây
        setTimeout(() => {
            runChestCheck();
        }, 5000);
    }
});