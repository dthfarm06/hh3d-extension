// Popup script đơn giản cho PHÚC LỢI ĐƯỜNG extension
console.log('🚀 Simple Popup script loaded');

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
        if (statusDisplay) {
            statusDisplay.textContent = message;
            statusDisplay.className = `status ${type}`;
        }
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    // Update test mode indicator
    function updateTestModeIndicator(isTestMode) {
        if (!testModeIndicator) return;
        
        if (isTestMode) {
            testModeIndicator.textContent = '🧪 TEST MODE ACTIVE (30s interval)';
            testModeIndicator.className = 'test-mode-status active';
        } else {
            testModeIndicator.textContent = '🏭 Production Mode (10min interval)';
            testModeIndicator.className = 'test-mode-status production';
        }
    }

    // Safe message sending với timeout và auto-inject
    function safeMessageSend(tabId, message, callback) {
        const timeout = setTimeout(() => {
            console.log('⏰ Message timeout');
            if (callback) callback(null, new Error('Timeout'));
        }, 5000);

        try {
            chrome.tabs.sendMessage(tabId, message, function(response) {
                clearTimeout(timeout);
                
                if (chrome.runtime.lastError) {
                    console.log('❌ Message error:', chrome.runtime.lastError.message);
                    
                    // Nếu lỗi connection, thử inject content script
                    if (chrome.runtime.lastError.message.includes('Could not establish connection')) {
                        console.log('🔄 Trying to inject content script...');
                        injectContentScriptAndRetry(tabId, message, callback);
                        return;
                    }
                    
                    if (callback) callback(null, chrome.runtime.lastError);
                    return;
                }
                
                if (callback) callback(response);
            });
        } catch (error) {
            clearTimeout(timeout);
            console.log('❌ Send error:', error);
            if (callback) callback(null, error);
        }
    }

    // Inject content script và retry message
    function injectContentScriptAndRetry(tabId, message, callback) {
        chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        }).then(() => {
            console.log('✅ Content script injected, retrying message...');
            
            // Đợi 2 giây cho content script khởi tạo
            setTimeout(() => {
                chrome.tabs.sendMessage(tabId, message, function(response) {
                    if (chrome.runtime.lastError) {
                        console.log('❌ Still failed after injection:', chrome.runtime.lastError.message);
                        if (callback) callback(null, chrome.runtime.lastError);
                        return;
                    }
                    if (callback) callback(response);
                });
            }, 2000);
            
        }).catch((error) => {
            console.error('❌ Failed to inject content script:', error);
            if (callback) callback(null, error);
        });
    }

    // Find phuc loi duong tab
    async function findPhucLoiDuongTab() {
        try {
            const tabs = await chrome.tabs.query({});
            return tabs.find(tab => 
                tab.url && (
                    tab.url.includes('hoathinh3d.lol/phuc-loi-duong') ||
                    tab.url.includes('mock-phucloiuong.html')
                )
            );
        } catch (error) {
            console.error('Error finding tab:', error);
            return null;
        }
    }

    // Event handlers
    if (checkStatusBtn) {
        checkStatusBtn.addEventListener('click', async function() {
            updateStatus('🔍 Đang tìm tab Phúc Lợi Đường...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                updateStatus('🎯 Đã tìm thấy tab Phúc Lợi Đường', 'success');
                
                // Switch to tab
                try {
                    await chrome.tabs.update(tab.id, {active: true});
                    updateStatus('✅ Đã chuyển đến tab Phúc Lợi Đường', 'success');
                } catch (error) {
                    console.error('Error switching tab:', error);
                }
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    if (manualCheckBtn) {
        manualCheckBtn.addEventListener('click', async function() {
            updateStatus('⚡ Đang thực hiện kiểm tra...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                safeMessageSend(tab.id, {type: 'manualCheck'}, function(response, error) {
                    if (error) {
                        updateStatus('❌ Lỗi kết nối: ' + error.message, 'error');
                    } else {
                        updateStatus('✅ Đã thực hiện kiểm tra', 'success');
                    }
                });
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    if (enableTestBtn) {
        enableTestBtn.addEventListener('click', async function() {
            updateStatus('🧪 Đang bật Test Mode...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                safeMessageSend(tab.id, {type: 'enableTestMode'}, function(response, error) {
                    if (error) {
                        updateStatus('❌ Lỗi bật test mode: ' + error.message, 'error');
                    } else {
                        updateStatus('🧪 Test Mode đã được bật', 'success');
                        updateTestModeIndicator(true);
                    }
                });
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    if (disableTestBtn) {
        disableTestBtn.addEventListener('click', async function() {
            updateStatus('🏭 Đang tắt Test Mode...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                safeMessageSend(tab.id, {type: 'disableTestMode'}, function(response, error) {
                    if (error) {
                        updateStatus('❌ Lỗi tắt test mode: ' + error.message, 'error');
                    } else {
                        updateStatus('🏭 Production Mode đã được bật', 'success');
                        updateTestModeIndicator(false);
                    }
                });
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    if (simulateCountdownBtn) {
        simulateCountdownBtn.addEventListener('click', async function() {
            updateStatus('⏰ Đang giả lập countdown...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                safeMessageSend(tab.id, {type: 'simulateCountdown'}, function(response, error) {
                    if (error) {
                        updateStatus('❌ Lỗi giả lập: ' + error.message, 'error');
                    } else {
                        updateStatus('⏰ Đã set countdown = 00:00', 'warning');
                    }
                });
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    if (clickChestsBtn) {
        clickChestsBtn.addEventListener('click', async function() {
            updateStatus('📦 Đang click rương...', 'checking');
            
            const tab = await findPhucLoiDuongTab();
            if (tab) {
                safeMessageSend(tab.id, {type: 'clickAllChests'}, function(response, error) {
                    if (error) {
                        updateStatus('❌ Lỗi click rương: ' + error.message, 'error');
                    } else {
                        updateStatus('📦 Đã click tất cả rương', 'success');
                    }
                });
            } else {
                updateStatus('❌ Không tìm thấy tab Phúc Lợi Đường', 'error');
            }
        });
    }

    // Initialize
    updateStatus('🎁 Extension đã sẵn sàng', 'success');
    updateTestModeIndicator(false);
    
    console.log('✅ Simple popup script initialized');
});

console.log('📝 Simple popup script ready');
