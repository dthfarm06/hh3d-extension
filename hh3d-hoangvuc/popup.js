// popup.js - Quản lý UI và cài đặt của extension

document.addEventListener('DOMContentLoaded', async function() {
    const targetUrlInput = document.getElementById('targetUrl');
    const intervalInput = document.getElementById('interval');
    const enableExtensionToggle = document.getElementById('enableExtension');
    const saveBtn = document.getElementById('saveBtn');
    const testBtn = document.getElementById('testBtn');
    const statusText = document.getElementById('statusText');
    const statusIndicator = document.getElementById('statusIndicator');
    const logContainer = document.getElementById('logContainer');

    // Tải cài đặt hiện tại
    await loadSettings();

    // Event listeners
    saveBtn.addEventListener('click', saveSettings);
    testBtn.addEventListener('click', testExtension);
    enableExtensionToggle.addEventListener('change', updateStatus);

    // Tải cài đặt từ storage
    async function loadSettings() {
        try {
            const result = await chrome.storage.local.get({
                targetUrl: 'https://hoathinh3d.gg/hoang-vuc',
                interval: 10,
                enabled: false
            });

            targetUrlInput.value = result.targetUrl;
            intervalInput.value = result.interval;
            enableExtensionToggle.checked = result.enabled;
            
            updateStatus();
            addLog('Đã tải cài đặt thành công');
        } catch (error) {
            addLog('Lỗi khi tải cài đặt: ' + error.message, 'error');
        }
    }

    // Lưu cài đặt
    async function saveSettings() {
        try {
            const settings = {
                targetUrl: targetUrlInput.value.trim(),
                interval: parseInt(intervalInput.value),
                enabled: enableExtensionToggle.checked
            };

            // Validate URL
            if (!isValidUrl(settings.targetUrl)) {
                addLog('URL không hợp lệ!', 'error');
                return;
            }

            // Validate interval
            if (settings.interval < 5 || settings.interval > 600) {
                addLog('Interval phải từ 5-600 giây!', 'error');
                return;
            }

            await chrome.storage.local.set(settings);
            
            // Gửi message đến background script để cập nhật
            chrome.runtime.sendMessage({
                action: 'updateSettings',
                settings: settings
            });

            addLog('Đã lưu cài đặt thành công ✓', 'success');
            updateStatus();
            
        } catch (error) {
            addLog('Lỗi khi lưu cài đặt: ' + error.message, 'error');
        }
    }

    // Test extension
    async function testExtension() {
        addLog('Đang test extension...', 'info');
        
        try {
            // Kiểm tra tab hiện tại
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            if (!tab.url.includes('hoathinh3d.gg')) {
                addLog('Vui lòng mở trang hoathinh3d.gg để test', 'warning');
                return;
            }

            // Gửi message test đến content script
            chrome.tabs.sendMessage(tab.id, {
                action: 'test'
            }, (response) => {
                if (chrome.runtime.lastError) {
                    addLog('Không thể kết nối với trang web. Hãy refresh trang.', 'error');
                } else if (response) {
                    addLog(`Test thành công: ${response.message}`, 'success');
                } else {
                    addLog('Không nhận được phản hồi từ trang web', 'warning');
                }
            });

        } catch (error) {
            addLog('Lỗi test: ' + error.message, 'error');
        }
    }

    // Cập nhật trạng thái
    function updateStatus() {
        const isEnabled = enableExtensionToggle.checked;
        const url = targetUrlInput.value;
        
        if (isEnabled && url) {
            statusText.textContent = 'Đang hoạt động';
            statusIndicator.className = 'status-indicator active';
        } else if (!isEnabled) {
            statusText.textContent = 'Đã tắt';
            statusIndicator.className = 'status-indicator inactive';
        } else {
            statusText.textContent = 'Chưa cấu hình';
            statusIndicator.className = 'status-indicator';
        }
    }

    // Thêm log
    function addLog(message, type = 'info') {
        const logItem = document.createElement('div');
        logItem.className = `log-item ${type}`;
        
        const timestamp = new Date().toLocaleTimeString('vi-VN');
        logItem.innerHTML = `<span class="timestamp">${timestamp}</span> ${message}`;
        
        logContainer.insertBefore(logItem, logContainer.firstChild);
        
        // Giới hạn số lượng log
        while (logContainer.children.length > 20) {
            logContainer.removeChild(logContainer.lastChild);
        }
    }

    // Validate URL
    function isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Lắng nghe messages từ background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'log') {
            addLog(message.text, message.type || 'info');
        } else if (message.action === 'statusUpdate') {
            addLog(message.text, 'info');
        }
    });
});