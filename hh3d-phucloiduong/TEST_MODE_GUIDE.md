# 🧪 Test Mode Documentation - Phúc Lợi Đường Extension

## Cách sử dụng Test Mode

### 1. Bật Test Mode

**Qua Console:**
```javascript
enableTestMode()  // Bật test mode, kiểm tra mỗi 30 giây
```

**Qua Extension Popup:**
- Mở extension popup
- Click "BẬT TEST MODE (30s)"

**Qua URL Parameter:**
```
https://hoathinh3d.lol/phuc-loi-duong?test=true
```

### 2. Tắt Test Mode

**Qua Console:**
```javascript
disableTestMode()  // Tắt test mode, về lại 10 phút
```

**Qua Extension Popup:**
- Mở extension popup
- Click "TẮT TEST MODE (10min)"

### 3. Test Functions

**Kiểm tra countdown ngay lập tức:**
```javascript
testFunctions.checkCountdown()
```

**Giả lập countdown = 00:00:**
```javascript
testFunctions.simulateCountdownZero()
```

**Click tất cả rương:**
```javascript
testFunctions.clickChests()
```

**Xem countdown hiện tại:**
```javascript
testFunctions.getCurrentCountdown()
```

**Hiển thị notification test:**
```javascript
testFunctions.showNotification('Test message', 'success')
```

### 4. Kiểm tra trạng thái

**Kiểm tra có đang ở test mode không:**
```javascript
isTestMode()  // true/false
```

## Test Scenarios

### Scenario 1: Test countdown detection
1. Bật test mode: `enableTestMode()`
2. Đợi 30 giây để thấy log kiểm tra
3. Kiểm tra console xem có log "🔍 Đang kiểm tra countdown timer..."

### Scenario 2: Test countdown = 00:00
1. Giả lập countdown: `testFunctions.simulateCountdownZero()`
2. Chờ 2 giây, extension sẽ tự động click rương
3. Kiểm tra xem có click rương không

### Scenario 3: Test tab không active
1. Bật test mode: `enableTestMode()`
2. Chuyển sang tab khác
3. Kiểm tra console sau 30 giây, vẫn phải có log

### Scenario 4: Test manual functions
1. Test click rương: `testFunctions.clickChests()`
2. Test notification: `testFunctions.showNotification('Test', 'info')`

## Unit Test

Mở file `unittest.html` để chạy automated tests:

```
file:///.../hh3d-phucloiduong/unittest.html
```

**Test Coverage:**
- ✅ Test Mode Configuration
- ✅ Countdown Detection  
- ✅ Chest Detection
- ✅ Extension API Mocking
- ✅ Notification System
- ✅ Configuration Validation

## Debugging Tips

### 1. Console Commands
```javascript
// Kiểm tra trạng thái
console.log('Test mode:', isTestMode());
console.log('Check interval:', getCheckInterval());
console.log('Current countdown:', testFunctions.getCurrentCountdown());

// Test functions
testFunctions.checkCountdown();
testFunctions.simulateCountdownZero();
testFunctions.clickChests();
```

### 2. Console Logs để theo dõi
- `🧪 TEST MODE ACTIVE` - Test mode đang hoạt động
- `🔍 Đang kiểm tra countdown timer...` - Extension đang kiểm tra
- `⏰ Countdown hiện tại: XX:XX` - Giá trị countdown
- `🎯 Countdown = 00:00` - Phát hiện countdown = 0
- `📦 Click rương X` - Đang click rương

### 3. Popup Test Controls
- **KIỂM TRA TRẠNG THÁI** - Tìm tab phúc lợi đường
- **KIỂM TRA NGAY** - Force check countdown ngay
- **BẬT TEST MODE** - Chuyển sang 30s interval  
- **TẮT TEST MODE** - Về lại 10min interval
- **GIẢ LẬP COUNTDOWN = 00:00** - Test scenario countdown zero
- **CLICK TẤT CẢ RƯƠNG** - Test click function

## Production vs Test Mode

| Feature | Production Mode | Test Mode |
|---------|----------------|-----------|
| Check Interval | 10 phút | 30 giây |
| Notification | Ít thông báo | Nhiều thông báo debug |
| Console Logs | Cơ bản | Chi tiết |
| Status Indicator | 🏭 Production | 🧪 Test Mode |

## Troubleshooting

**Lỗi: Extension không hoạt động**
1. Kiểm tra console có error không
2. Reload extension trong Chrome Extensions page
3. Reload trang phúc lợi đường

**Lỗ: Test mode không bật được**
1. Hard refresh trang (Ctrl+F5)
2. Kiểm tra localStorage: `localStorage.getItem('phucLoiDuong_testMode')`
3. Bật test mode qua console: `enableTestMode()`

**Lỗi: Countdown không được detect**
1. Kiểm tra element exists: `document.querySelector('#countdown-timer')`
2. Kiểm tra text content: `testFunctions.getCurrentCountdown()`

**Lỗi: Rương không được click**
1. Kiểm tra rương elements: `document.querySelectorAll('.chest-box')`
2. Test manual click: `testFunctions.clickChests()`
