// HH3D Khoang Mach Auto Extension - Content Script
console.log('[HH3D Extension] Content script loaded on:', window.location.href);

class HH3DAutoClicker {
  constructor() {
    this.targetUrl = ''; // Sẽ được set từ background script hoặc popup
    this.isRunning = false;
    this.checkInterval = null;
    this.init();
  }

  init() {
    console.log('[HH3D Extension] Initializing auto clicker...');
    
    // Hiển thị thông tin profile
    this.showProfileInfo();
    
    // Lấy target URL từ storage
    chrome.storage.sync.get(['targetUrl'], (result) => {
      if (result.targetUrl) {
        this.targetUrl = result.targetUrl;
        console.log('[HH3D Extension] Target URL loaded:', this.targetUrl);
        this.checkIfShouldRun();
      } else {
        console.log('[HH3D Extension] No target URL configured');
      }
    });

    // Listen for storage changes
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (changes.targetUrl) {
        this.targetUrl = changes.targetUrl.newValue;
        console.log('[HH3D Extension] Target URL updated:', this.targetUrl);
        this.checkIfShouldRun();
      }
    });
  }

  checkIfShouldRun() {
    const currentUrl = window.location.href;
    console.log('[HH3D Extension] Checking URL match:', {
      current: currentUrl,
      target: this.targetUrl
    });

    if (this.targetUrl && currentUrl.includes(this.targetUrl)) {
      console.log('[HH3D Extension] URL matches! Starting auto clicker...');
      this.startAutoClick();
    } else {
      console.log('[HH3D Extension] URL does not match. Stopping auto clicker...');
      this.stopAutoClick();
    }
  }

  startAutoClick() {
    if (this.isRunning) {
      console.log('[HH3D Extension] Auto clicker already running');
      return;
    }

    this.isRunning = true;
    console.log('[HH3D Extension] Starting auto clicker with 5 minute interval...');
    
    // Chạy ngay lần đầu
    this.checkAndClick();
    
    // Sau đó chạy mỗi 5 phút (300,000 milliseconds)
    this.checkInterval = setInterval(() => {
      console.log('[HH3D Extension] 5 minutes passed, checking for modal and buttons again...');
      this.checkAndClick();
    }, 5 * 60 * 1000); // 5 phút = 5 * 60 * 1000 ms
  }

  stopAutoClick() {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    console.log('[HH3D Extension] Auto clicker stopped');
  }

  async checkAndClick() {
    try {
      const currentTime = new Date().toLocaleTimeString();
      console.log(`[HH3D Extension] [${currentTime}] Starting check cycle for modal and buttons...`);
      
      // Lưu thời gian check hiện tại
      chrome.storage.sync.set({
        lastCheckTime: Date.now()
      });
      
      // Bước 1: Tìm modal với id = user-modal và style="display: block;"
      const modal = document.getElementById('user-modal');
      
      if (!modal) {
        console.log('[HH3D Extension] Modal #user-modal not found');
        return;
      }

      const modalStyle = window.getComputedStyle(modal);
      const displayStyle = modalStyle.display;
      
      console.log('[HH3D Extension] Modal found with display style:', displayStyle);
      
      if (displayStyle !== 'block') {
        console.log('[HH3D Extension] Modal is not visible (display is not "block")');
        return;
      }

      console.log('[HH3D Extension] Modal is visible! Looking for reload button...');

      // Bước 2: Tìm và nhấn nút reload-btn
      const reloadBtn = modal.querySelector('.reload-btn, #reload-btn, [class*="reload"], button[onclick*="reload"]');
      
      if (!reloadBtn) {
        console.log('[HH3D Extension] Reload button not found in modal');
        return;
      }

      console.log('[HH3D Extension] Found reload button:', reloadBtn);
      
      // Click reload button
      reloadBtn.click();
      console.log('[HH3D Extension] Clicked reload button! Waiting 3 seconds...');

      // Bước 3: Đợi 3 giây
      await this.delay(3000);

      // Bước 4: Tìm và nhấn nút claim-reward
      console.log('[HH3D Extension] Looking for claim reward button...');
      
      const claimBtn = document.querySelector('button.claim-reward[data-mine-id="68"][data-user-id="125020"]');
      
      if (!claimBtn) {
        console.log('[HH3D Extension] Claim reward button not found with exact attributes. Trying broader search...');
        
        // Thử tìm với class claim-reward
        const claimBtnAlt = document.querySelector('button.claim-reward');
        if (claimBtnAlt) {
          console.log('[HH3D Extension] Found alternative claim reward button:', claimBtnAlt);
          claimBtnAlt.click();
          console.log('[HH3D Extension] Clicked alternative claim reward button!');
          
          // Phát âm thanh thành công
          this.playSuccessSound();
        } else {
          console.log('[HH3D Extension] No claim reward button found at all');
        }
        return;
      }

      console.log('[HH3D Extension] Found exact claim reward button:', claimBtn);
      
      // Click claim button
      claimBtn.click();
      console.log('[HH3D Extension] Clicked claim reward button successfully!');
      
      // Phát âm thanh thành công
      this.playSuccessSound();

    } catch (error) {
      console.error('[HH3D Extension] Error in checkAndClick:', error);
    }
  }

  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async showProfileInfo() {
    try {
      const result = await chrome.storage.local.get(['profileId']);
      let profileId = result.profileId;
      
      if (!profileId) {
        profileId = 'Profile_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        await chrome.storage.local.set({ profileId: profileId });
      }
      
      console.log(`[HH3D Extension] 👤 Running on Profile: ${profileId}`);
      console.log(`[HH3D Extension] 🌐 Current URL: ${window.location.href}`);
      
    } catch (error) {
      console.log('[HH3D Extension] Error getting profile info:', error);
    }
  }

  playSuccessSound() {
    try {
      // Tạo audio element để phát âm thanh
      const audio = new Audio(chrome.runtime.getURL('sounds/khoangmach.mp3'));
      audio.volume = 0.5;
      audio.play().then(() => {
        console.log('[HH3D Extension] Success sound played');
      }).catch(error => {
        console.log('[HH3D Extension] Could not play sound:', error);
      });
    } catch (error) {
      console.log('[HH3D Extension] Error creating audio:', error);
    }
  }
}

// Khởi tạo extension khi DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new HH3DAutoClicker();
  });
} else {
  new HH3DAutoClicker();
}

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('[HH3D Extension] Received message:', request);
  
  if (request.action === 'checkStatus') {
    sendResponse({
      url: window.location.href,
      running: window.hh3dAutoClicker ? window.hh3dAutoClicker.isRunning : false
    });
  } else if (request.action === 'manualCheck') {
    if (window.hh3dAutoClicker) {
      window.hh3dAutoClicker.checkAndClick();
    }
    sendResponse({ success: true });
  }
});

// Theo dõi URL changes (cho SPA)
let currentUrl = window.location.href;
const observer = new MutationObserver(() => {
  if (window.location.href !== currentUrl) {
    currentUrl = window.location.href;
    console.log('[HH3D Extension] URL changed to:', currentUrl);
    if (window.hh3dAutoClicker) {
      window.hh3dAutoClicker.checkIfShouldRun();
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

console.log('[HH3D Extension] Content script fully initialized');