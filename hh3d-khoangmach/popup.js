// HH3D Khoang Mach Auto Extension - Popup Script
console.log('[HH3D Extension] Popup script loaded');

class PopupManager {
  constructor() {
    this.elements = {
      targetUrl: document.getElementById('targetUrl'),
      enabledToggle: document.getElementById('enabledToggle'),
      enabledIndicator: document.getElementById('enabledIndicator'),
      saveBtn: document.getElementById('saveBtn'),
      testBtn: document.getElementById('testBtn'),
      clearLogsBtn: document.getElementById('clearLogsBtn'),
      refreshBtn: document.getElementById('refreshBtn'),
      currentUrl: document.getElementById('currentUrl'),
      extensionStatus: document.getElementById('extensionStatus'),
      lastActivity: document.getElementById('lastActivity'),
      nextCheck: document.getElementById('nextCheck'),
      currentProfile: document.getElementById('currentProfile'),
      logsContainer: document.getElementById('logsContainer')
    };
    
    this.logs = [];
    this.init();
  }

  init() {
    this.log('Popup khởi tạo...');
    this.detectProfile();
    this.setupEventListeners();
    this.loadSettings();
    this.updateStatus();
    
    // Auto refresh status every 30 seconds
    setInterval(() => {
      this.updateStatus();
    }, 30000);
  }

  setupEventListeners() {
    this.elements.saveBtn.addEventListener('click', () => this.saveSettings());
    this.elements.testBtn.addEventListener('click', () => this.testManual());
    this.elements.clearLogsBtn.addEventListener('click', () => this.clearLogs());
    this.elements.refreshBtn.addEventListener('click', () => this.refresh());
    
    this.elements.enabledToggle.addEventListener('change', (e) => {
      this.updateEnabledIndicator(e.target.checked);
    });
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['targetUrl', 'isEnabled']);
      
      this.elements.targetUrl.value = result.targetUrl || '';
      this.elements.enabledToggle.checked = result.isEnabled !== false;
      this.updateEnabledIndicator(this.elements.enabledToggle.checked);
      
      this.log(`Đã tải cấu hình: URL="${result.targetUrl || 'chưa set'}", Enabled=${result.isEnabled !== false}`);
    } catch (error) {
      this.log(`Lỗi khi tải cấu hình: ${error.message}`);
    }
  }

  async saveSettings() {
    try {
      const targetUrl = this.elements.targetUrl.value.trim();
      const isEnabled = this.elements.enabledToggle.checked;
      
      await chrome.storage.sync.set({
        targetUrl: targetUrl,
        isEnabled: isEnabled
      });
      
      this.log(`✅ Đã lưu cấu hình: URL="${targetUrl}", Enabled=${isEnabled}`);
      
      // Visual feedback
      const originalText = this.elements.saveBtn.textContent;
      this.elements.saveBtn.textContent = '✅ Đã lưu!';
      this.elements.saveBtn.style.background = '#4CAF50';
      
      setTimeout(() => {
        this.elements.saveBtn.textContent = originalText;
        this.elements.saveBtn.style.background = '';
      }, 2000);
      
    } catch (error) {
      this.log(`❌ Lỗi khi lưu cấu hình: ${error.message}`);
    }
  }

  async testManual() {
    try {
      this.log('🧪 Đang thử nghiệm thủ công...');
      
      // Get active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab) {
        this.log('❌ Không tìm thấy tab active');
        return;
      }
      
      // Send message to content script
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'manualCheck' });
      
      if (response && response.success) {
        this.log('✅ Đã gửi lệnh test thủ công đến content script');
      } else {
        this.log('⚠️ Content script không phản hồi hoặc có lỗi');
      }
      
    } catch (error) {
      this.log(`❌ Lỗi khi test thủ công: ${error.message}`);
    }
  }

  async updateStatus() {
    try {
      // Get current tab info
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab) {
        this.elements.currentUrl.textContent = this.truncateUrl(tab.url);
        
        // Check if content script is responding
        try {
          const response = await chrome.tabs.sendMessage(tab.id, { action: 'checkStatus' });
          if (response) {
            this.elements.extensionStatus.textContent = response.running ? 
              '🟢 Đang chạy' : '🟡 Chờ điều kiện';
          }
        } catch {
          this.elements.extensionStatus.textContent = '🔴 Không kết nối được';
        }
      } else {
        this.elements.currentUrl.textContent = 'Không xác định';
        this.elements.extensionStatus.textContent = '🔴 Không có tab active';
      }
      
      // Get last activity and calculate next check
      const result = await chrome.storage.sync.get(['lastActivity', 'lastCheckTime']);
      if (result.lastActivity) {
        const lastTime = new Date(result.lastActivity);
        this.elements.lastActivity.textContent = this.formatTime(lastTime);
      }
      
      // Calculate next check time (last check + 5 minutes)
      if (result.lastCheckTime) {
        const lastCheckTime = new Date(result.lastCheckTime);
        const nextCheckTime = new Date(lastCheckTime.getTime() + 5 * 60 * 1000); // +5 minutes
        const now = new Date();
        
        if (nextCheckTime > now) {
          const timeLeft = Math.ceil((nextCheckTime - now) / 1000 / 60); // minutes left
          this.elements.nextCheck.textContent = `Còn ${timeLeft} phút`;
        } else {
          this.elements.nextCheck.textContent = 'Sắp kiểm tra';
        }
      } else {
        this.elements.nextCheck.textContent = 'Chưa bắt đầu';
      }
      
    } catch (error) {
      this.log(`Lỗi cập nhật trạng thái: ${error.message}`);
    }
  }

  updateEnabledIndicator(enabled) {
    this.elements.enabledIndicator.className = `status-indicator ${enabled ? 'active' : 'inactive'}`;
  }

  async detectProfile() {
    try {
      // Tạo unique profile ID dựa trên extension storage
      const result = await chrome.storage.local.get(['profileId']);
      let profileId = result.profileId;
      
      if (!profileId) {
        // Tạo ID mới cho profile này
        profileId = 'Profile_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        await chrome.storage.local.set({ profileId: profileId });
        this.log(`🆔 Tạo Profile ID mới: ${profileId}`);
      }
      
      this.elements.currentProfile.textContent = profileId;
      this.log(`👤 Profile hiện tại: ${profileId}`);
      
    } catch (error) {
      this.elements.currentProfile.textContent = 'Không xác định';
      this.log(`❌ Lỗi detect profile: ${error.message}`);
    }
  }

  clearLogs() {
    this.logs = [];
    this.elements.logsContainer.innerHTML = '';
    this.log('🗑️ Đã xóa tất cả logs');
  }

  refresh() {
    this.log('🔄 Đang refresh...');
    this.loadSettings();
    this.updateStatus();
  }

  log(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    
    this.logs.push(logEntry);
    
    // Keep only last 50 logs
    if (this.logs.length > 50) {
      this.logs = this.logs.slice(-50);
    }
    
    // Update UI
    const logElement = document.createElement('div');
    logElement.className = 'log-entry';
    logElement.innerHTML = `<span class="log-time">[${timestamp}]</span>${message}`;
    
    this.elements.logsContainer.appendChild(logElement);
    
    // Auto scroll to bottom
    this.elements.logsContainer.scrollTop = this.elements.logsContainer.scrollHeight;
    
    // Console log for debugging
    console.log('[HH3D Extension Popup]', message);
  }

  truncateUrl(url) {
    if (!url) return 'N/A';
    if (url.length <= 40) return url;
    return url.substring(0, 37) + '...';
  }

  formatTime(date) {
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) { // Less than 1 minute
      return 'Vừa xong';
    } else if (diff < 3600000) { // Less than 1 hour
      return `${Math.floor(diff / 60000)} phút trước`;
    } else if (diff < 86400000) { // Less than 1 day
      return `${Math.floor(diff / 3600000)} giờ trước`;
    } else {
      return date.toLocaleDateString('vi-VN');
    }
  }
}

// Initialize popup when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.popupManager = new PopupManager();
  });
} else {
  window.popupManager = new PopupManager();
}

console.log('[HH3D Extension] Popup script initialized');