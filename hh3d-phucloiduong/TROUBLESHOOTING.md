# 🛠️ Khắc Phục Lỗi "Could not establish connection"

## ❌ Mô tả lỗi
```
Unchecked runtime.lastError: Could not establish connection. Receiving end does not exist.
```

## 🔍 Nguyên nhân
1. **Content script chưa được load** khi popup cố gắng gửi message
2. **Tab chưa hoàn toàn load** website 
3. **Extension bị disable/reload** trong quá trình sử dụng
4. **Content script bị lỗi** và không thể nhận message

## ✅ Các giải pháp đã implement

### 1. **Retry Mechanism**
- Popup sẽ tự động retry 3 lần khi gặp lỗi connection
- Delay 1 giây giữa mỗi lần retry

### 2. **Content Script Detection**
- Ping content script trước khi gửi message chính
- Auto-inject content script nếu chưa có

### 3. **Proper Error Handling**
- Tất cả message đều có error handling
- Clear error messages cho user

### 4. **Safe Message Wrapper**
- Helper functions để gửi message an toàn
- Automatic fallback mechanisms

## 🧪 Cách test và debug

### **Bước 1: Sử dụng Mock Test Page**
```
file:///path/to/mock-phucloiuong.html
```
- Mở file này thay vì website thật
- Extension sẽ detect và hoạt động bình thường

### **Bước 2: Check Console Logs**
**Popup Console:**
```javascript
// Mở DevTools cho popup
// Click chuột phải vào extension icon > Inspect popup
```

**Content Script Console:**
```javascript
// Mở DevTools cho trang web
// Check tab Console
```

### **Bước 3: Manual Testing**
```javascript
// Test trong content script console
testFunctions.checkCountdown()
testFunctions.simulateCountdownZero()

// Test trong popup console  
window.extensionHelper.checkContentScriptReady(tabId, callback)
```

### **Bước 4: Force Inject Content Script**
```javascript
// Trong popup console
const tabs = await chrome.tabs.query({active: true, currentWindow: true});
await window.extensionHelper.ensureContentScript(tabs[0].id);
```

## 🔧 Troubleshooting Steps

### **Nếu vẫn gặp lỗi:**

**1. Hard Reload Extension**
```
Chrome > Extensions > Reload extension
```

**2. Hard Reload Website**
```
Ctrl + F5 hoặc Ctrl + Shift + R
```

**3. Check Extension Permissions**
```json
{
  "permissions": ["activeTab", "scripting", "tabs", "storage", "alarms"],
  "host_permissions": ["https://hoathinh3d.lol/*", "file:///*"]
}
```

**4. Check Content Script Injection**
```javascript
// Trong popup console
chrome.scripting.executeScript({
  target: { tabId: currentTab.id },
  files: ['config.js', 'content.js']
});
```

**5. Use Test Mode để debug nhanh**
```javascript
// Bật test mode (30s interval)
enableTestMode()

// Test function từ console
testFunctions.simulateCountdownZero()
```

## 📋 Log Messages để theo dõi

### **Success Messages:**
- `✅ Content script already ready`
- `✅ Content script injected`
- `🏓 Ping received from popup`
- `📨 Message received in content script`

### **Error Messages:**
- `❌ Message error: Could not establish connection`
- `🔄 Retrying... (1/3)`
- `❌ Content script chưa load. Reload trang và thử lại.`

### **Info Messages:**
- `🔍 Đang kiểm tra content script...`
- `📥 Injecting content script...`

## 🎯 Best Practices

### **Để tránh lỗi connection:**

1. **Luôn đợi trang load hoàn toàn** trước khi test extension
2. **Sử dụng mock-phucloiuong.html** để test thay vì website thật
3. **Enable Test Mode** để test nhanh (30s thay vì 10 phút)
4. **Check console logs** thường xuyên để debug
5. **Reload extension** khi thay đổi code

### **Workflow để test:**

```bash
1. Load extension vào Chrome
2. Mở mock-phucloiuong.html
3. Đợi 2-3 giây cho page load
4. Mở extension popup
5. Click "KIỂM TRA TRẠNG THÁI"
6. Nếu lỗi, click "KIỂM TRA NGAY" để retry
```

## 📁 Files liên quan

- `popup.js` - Error handling logic
- `content.js` - Message listener with proper response
- `messaging-helper.js` - Safe messaging wrapper
- `mock-phucloiuong.html` - Test page
- `background.js` - Background service worker

## 🆘 Nếu vẫn không hoạt động

1. Check Chrome version (cần Chrome 88+)
2. Disable other extensions có thể conflict
3. Check antivirus không block extension
4. Try Chrome Incognito mode
5. Check Windows Defender/Firewall settings
