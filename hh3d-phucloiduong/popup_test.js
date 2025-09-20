// Popup script cho PHÚC LỢI ĐƯỜNG extension với Test Mode
console.log('🚀 Popup script loaded với Test Mode');

document.addEventListener('DOMContentLoaded', function() {
    const statusDisplay = document.getElementById('status-display');
    const testModeIndicator = document.getElementById('test-mode-indicator');
    const checkStatusBtn = document.getElementById('check-status-btn');
    const manualCheckBtn = document.getElementById('manual-check-btn');
    const enableTestBtn = document.getElementById('enable-test-btn');
    const disableTestBtn = document.getElementById('disable-test-btn');
    const simulateCountdownBtn = document.getElementById('simulate-countdown-btn');
    const clickChestsBtn = document.getElementById('click-chests-btn');

    // Update status display
    function updateStatus(message, type = 'info') {
        statusDisplay.textContent = message;
        statusDisplay.className = `status ${type}`;
    }

    // Update test mode indicator
    function updateTestModeIndicator(isTestMode) {
        if (isTestMode) {
            testModeIndicator.textContent = '🧪 TEST MODE ACTIVE (30s interval)';
            testModeIndicator.className = 'test-mode-status active';
        } else {
            testModeIndicator.textContent = '🏭 Production Mode (10min interval)';
            testModeIndicator.className = 'test-mode-status production';
        }
    }

    // Check current test mode status
    function checkTestModeStatus() {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const currentTab = tabs[0];
            
            if (currentTab.url.includes('phuc-loi-duong') || 
                currentTab.url.includes('mock-phucloiuong.html')) {
                
                chrome.tabs.sendMessage(currentTab.id, {type: 'getTestModeStatus'}, function(response) {
                    if (chrome.runtime.lastError) {
                        console.log('Content script not ready yet');
                        updateTestModeIndicator(false);
                        return;
                    }
                    
                    if (response && response.isTestMode !== undefined) {
                        updateTestModeIndicator(response.isTestMode);
                    }
                });
            } else {
                updateTestModeIndicator(false);
                updateStatus('❌ Không ở trang Phúc Lợi Đường', 'error');
            }
        });
    }

    // Perform Phuc Loi Duong click function
    async function performPhucLoiDuongClick() {
        console.log('🔍 Bắt đầu kiểm tra trang Phúc Lợi Đường...');
        updateStatus('🔍 Đang tìm tab Phúc Lợi Đường...', 'checking');
        
        try {
            // Query all tabs
            const tabs = await chrome.tabs.query({});
            console.log('📄 Total tabs found:', tabs.length);
            
            // Find Phúc Lợi Đường tab
            const phucLoiDuongTab = tabs.find(tab => 
                tab.url && (
                    tab.url.includes('hoathinh3d.lol/phuc-loi-duong') ||
                    tab.url.includes('mock-phucloiuong.html')
                )
            );
            
            if (phucLoiDuongTab) {
                console.log('🎯 Tìm thấy tab Phúc Lợi Đường:', phucLoiDuongTab.url);
                updateStatus('🎯 Đã tìm thấy tab Phúc Lợi Đường', 'success');
                
                // Switch to that tab
                await chrome.tabs.update(phucLoiDuongTab.id, {active: true});
                
                // Send message to content script
                chrome.tabs.sendMessage(phucLoiDuongTab.id, {type: 'manualCheck'}, function(response) {
                    if (chrome.runtime.lastError) {
                        console.log('Error:', chrome.runtime.lastError);
                        updateStatus('❌ Lỗi kết nối content script', 'error');
                        return;
                    }
                    
                    console.log('✅ Manual check completed:', response);
                    updateStatus('✅ Đã thực hiện kiểm tra countdown', 'success');
                });
                
            } else {
                console.log('❌ Không tìm thấy tab Phúc Lợi Đường');
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
                
                // Suggest opening the page
                setTimeout(() => {
                    updateStatus('💡 Vui lòng mở trang phuc-loi-duong trước', 'info');
                }, 2000);
            }
            
        } catch (error) {
            console.error('Error:', error);
            updateStatus('❌ Lỗi khi tìm tab: ' + error.message, 'error');
        }
    }

    // Send message to content script in active tab
    function sendMessageToActiveTab(message, callback) {
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const currentTab = tabs[0];
            
            if (currentTab.url.includes('phuc-loi-duong') || 
                currentTab.url.includes('mock-phucloiuong.html')) {
                
                chrome.tabs.sendMessage(currentTab.id, message, callback);
            } else {
                updateStatus('❌ Không ở trang Phúc Lợi Đường', 'error');
            }
        });
    }

    // Event listeners
    checkStatusBtn.addEventListener('click', function() {
        performPhucLoiDuongClick();
    });

    manualCheckBtn.addEventListener('click', function() {
        updateStatus('⚡ Đang thực hiện kiểm tra ngay...', 'checking');
        sendMessageToActiveTab({type: 'manualCheck'}, function(response) {
            if (chrome.runtime.lastError) {
                updateStatus('❌ Lỗi kết nối', 'error');
                return;
            }
            updateStatus('✅ Đã kiểm tra countdown', 'success');
        });
    });

    enableTestBtn.addEventListener('click', function() {
        updateStatus('🧪 Đang bật Test Mode...', 'checking');
        sendMessageToActiveTab({type: 'enableTestMode'}, function(response) {
            setTimeout(() => {
                checkTestModeStatus();
                updateStatus('🧪 Test Mode đã được bật', 'success');
            }, 1000);
        });
    });

    disableTestBtn.addEventListener('click', function() {
        updateStatus('🏭 Đang tắt Test Mode...', 'checking');
        sendMessageToActiveTab({type: 'disableTestMode'}, function(response) {
            setTimeout(() => {
                checkTestModeStatus();
                updateStatus('🏭 Production Mode đã được bật', 'success');
            }, 1000);
        });
    });

    simulateCountdownBtn.addEventListener('click', function() {
        updateStatus('⏰ Đang giả lập countdown = 00:00...', 'checking');
        sendMessageToActiveTab({type: 'simulateCountdown'}, function(response) {
            updateStatus('⏰ Đã set countdown = 00:00', 'warning');
        });
    });

    clickChestsBtn.addEventListener('click', function() {
        updateStatus('📦 Đang click tất cả rương...', 'checking');
        sendMessageToActiveTab({type: 'clickAllChests'}, function(response) {
            updateStatus('📦 Đã click tất cả rương', 'success');
        });
    });

    // Initialize
    checkTestModeStatus();
    updateStatus('🎁 Extension sẵn sàng', 'success');
});

console.log('✅ Popup script initialized với Test Mode');
