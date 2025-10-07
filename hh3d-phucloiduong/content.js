// content.js - Content script chạy trên các trang web
(function() {
    'use strict';
    
    // Đánh dấu rằng content script đã được load
    if (window.hh3dAutoChestLoaded) {
        console.log('🔄 Content script đã được load trước đó, bỏ qua...');
        return;
    }
    window.hh3dAutoChestLoaded = true;
    
    console.log('🚀 HH3D Auto Chest content script loaded on:', window.location.href);
    console.log('⏰ Thời gian load:', new Date().toLocaleTimeString());
    
    // Lắng nghe message từ background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        switch (message.type) {
            case 'checkChests':
                const result = checkForChests(message.chestPriority);
                sendResponse(result);
                break;
            case 'clickChest':
                const success = clickChest(message.chestName);
                sendResponse({ success: success });
                break;
        }
        return true;
    });
    
    // Hàm kiểm tra sự tồn tại của các rương
    function checkForChests(chestPriority) {
        console.log('Đang kiểm tra rương trên trang:', window.location.href);
        
        // Kiểm tra xem có container rương không
        const chestContainer = document.querySelector('.chest-progress-container');
        if (!chestContainer) {
            console.log('Không tìm thấy container rương');
            return { found: false, reason: 'no_container' };
        }
        
        // Tìm kiếm các ảnh theo thứ tự ưu tiên
        for (const chest of chestPriority) {
            const images = document.querySelectorAll('img');
            
            for (const img of images) {
                if (img.src && img.src.includes(chest.name)) {
                    console.log('Tìm thấy rương:', chest.name, chest.label);
                    
                    // Tìm chest-box container
                    const chestBox = img.closest('.chest-box');
                    
                    return {
                        found: true,
                        chestName: chest.name,
                        chestLabel: chest.label,
                        waitTime: chest.waitTime,
                        hasContainer: !!chestBox,
                        containerClasses: chestBox ? chestBox.className : ''
                    };
                }
            }
        }
        
        console.log('Không tìm thấy rương nào cần mở');
        return { found: false, reason: 'no_chest_found' };
    }
    
    // Hàm click vào rương
    function clickChest(chestName) {
        console.log('Đang thực hiện click vào rương:', chestName);
        
        const images = document.querySelectorAll('img');
        let clicked = false;
        
        for (const img of images) {
            if (img.src && img.src.includes(chestName)) {
                // Tạo các event click thực tế
                const events = ['mousedown', 'mouseup', 'click'];
                
                events.forEach(eventType => {
                    const event = new MouseEvent(eventType, {
                        view: window,
                        bubbles: true,
                        cancelable: true
                    });
                    img.dispatchEvent(event);
                });
                
                // Thử click vào parent container
                const chestBox = img.closest('.chest-box');
                if (chestBox) {
                    events.forEach(eventType => {
                        const event = new MouseEvent(eventType, {
                            view: window,
                            bubbles: true,
                            cancelable: true
                        });
                        chestBox.dispatchEvent(event);
                    });
                }
                
                // Thử focus và trigger các event khác
                if (img.focus) img.focus();
                if (chestBox && chestBox.focus) chestBox.focus();
                
                console.log('Đã thực hiện click vào rương:', chestName);
                clicked = true;
                break;
            }
        }
        
        return clicked;
    }
    
    // Hàm helper để monitor thay đổi DOM
    function startDOMMonitoring() {
        const observer = new MutationObserver((mutations) => {
            // Có thể thêm logic để detect thay đổi trong container rương
            // và thông báo lại cho background script
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'src']
        });
        
        return observer;
    }
    
    // Bắt đầu monitoring nếu trang có chứa rương
    if (document.querySelector('.chest-progress-container')) {
        startDOMMonitoring();
    }
    
    // Thêm CSS để highlight rương khi debug (có thể bỏ trong production)
    const debugStyle = document.createElement('style');
    debugStyle.textContent = `
        .chest-box {
            transition: all 0.3s ease;
        }
        .chest-box:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
    `;
    document.head.appendChild(debugStyle);
    
})();