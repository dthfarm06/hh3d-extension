// popup.js - Xử lý giao diện popup
document.addEventListener('DOMContentLoaded', async () => {
    // Lấy các element
    const targetUrlInput = document.getElementById('targetUrl');
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const timeRemaining = document.getElementById('timeRemaining');
    const lastChest = document.getElementById('lastChest');
    const startBtn = document.getElementById('startBtn');
    const runNowBtn = document.getElementById('runNowBtn');
    const stopBtn = document.getElementById('stopBtn');

    // Load settings từ storage
    const result = await chrome.storage.sync.get(['targetUrl', 'isActive', 'lastChest']);
    if (result.targetUrl) {
        targetUrlInput.value = result.targetUrl;
    }
    if (result.lastChest) {
        lastChest.textContent = result.lastChest;
    }

    // Cập nhật UI dựa vào trạng thái hiện tại
    updateUI(result.isActive || false);

    // Lắng nghe thay đổi từ background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'statusUpdate') {
            updateUI(message.isActive, message.timeRemaining, message.lastChest);
        }
    });

    // Event listeners
    startBtn.addEventListener('click', async () => {
        const url = targetUrlInput.value.trim();
        if (!url) {
            alert('Vui lòng nhập URL trang web cần theo dõi!');
            return;
        }

        // Lưu URL vào storage
        await chrome.storage.sync.set({ targetUrl: url });
        
        // Gửi message tới background script để bắt đầu
        chrome.runtime.sendMessage({ 
            type: 'start',
            targetUrl: url
        });
    });

    runNowBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'runNow' });
    });

    stopBtn.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'stop' });
    });

    // Lưu URL khi thay đổi
    targetUrlInput.addEventListener('change', async () => {
        const url = targetUrlInput.value.trim();
        if (url) {
            await chrome.storage.sync.set({ targetUrl: url });
        }
    });

    // Cập nhật trạng thái định kỳ
    setInterval(async () => {
        const response = await chrome.runtime.sendMessage({ type: 'getStatus' });
        if (response) {
            updateUI(response.isActive, response.timeRemaining, response.lastChest);
        }
    }, 1000);

    function updateUI(isActive, timeRemainingSeconds, lastChestFound) {
        // Cập nhật trạng thái
        if (isActive) {
            if (timeRemainingSeconds > 0) {
                statusIndicator.className = 'active-indicator waiting';
                statusText.textContent = 'Đang chờ';
                runNowBtn.disabled = false;
            } else {
                statusIndicator.className = 'active-indicator running';
                statusText.textContent = 'Đang chạy';
                runNowBtn.disabled = false;
            }
            startBtn.textContent = 'Đang chạy...';
            startBtn.disabled = true;
        } else {
            statusIndicator.className = 'active-indicator stopped';
            statusText.textContent = 'Đã dừng';
            startBtn.textContent = 'Bắt đầu';
            startBtn.disabled = false;
            runNowBtn.disabled = true;
        }

        // Cập nhật thời gian còn lại
        if (timeRemainingSeconds > 0) {
            const minutes = Math.floor(timeRemainingSeconds / 60);
            const seconds = timeRemainingSeconds % 60;
            timeRemaining.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        } else if (isActive) {
            timeRemaining.textContent = 'Đang kiểm tra...';
        } else {
            timeRemaining.textContent = '--';
        }

        // Cập nhật rương cuối
        if (lastChestFound) {
            lastChest.textContent = lastChestFound;
        }
    }
});