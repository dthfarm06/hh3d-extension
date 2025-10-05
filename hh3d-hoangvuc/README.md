# HH3D Hoàng Vực Auto Attack Extension

Chrome Extension tự động tấn công boss trong game Hoàng Vực trên trang hoathinh3d.gg

## 🎯 Tính năng

- ✅ Tự động phát hiện khi popup boss xuất hiện (`id="boss-damage-screen"` với `display: block`)
- ✅ Tự động click nút tấn công (`<button class="attack-button" onclick="attackBoss()">⚔️Tấn Công</button>`)
- ✅ Hoạt động ở background, không cần tab đang active
- ✅ Cấu hình URL và thời gian interval qua popup UI
- ✅ Logs chi tiết và status realtime
- ✅ Test function để kiểm tra extension

## 📦 Cấu trúc files

```
hh3d-hoangvuc/
├── manifest.json       # Cấu hình extension
├── background.js       # Service worker, monitor tabs
├── content.js          # Script chạy trên trang web
├── popup.html          # Giao diện popup
├── popup.js            # Logic popup
├── styles.css          # CSS cho popup
├── icons/              # Icons (cần tạo thêm)
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── README.md           # File này
```

## 🚀 Cách cài đặt

1. **Tạo icons** (hiện tại chưa có):
   - Tạo 3 file icon PNG trong thư mục `icons/`:
     - `icon-16.png` (16x16 pixels)
     - `icon-48.png` (48x48 pixels) 
     - `icon-128.png` (128x128 pixels)
   - Có thể dùng tool online như Canva hoặc Photoshop
   - Hoặc dùng emoji ⚔️ làm icon tạm

2. **Load extension vào Chrome**:
   - Mở Chrome, vào `chrome://extensions/`
   - Bật "Developer mode" (góc trên bên phải)
   - Click "Load unpacked" 
   - Chọn thư mục `hh3d-hoangvuc`

3. **Cấu hình extension**:
   - Click icon extension trên toolbar
   - Nhập URL: `https://hoathinh3d.gg/hoang-vuc` 
   - Chọn interval (mặc định 600 giây)
   - Bật toggle "Bật Auto Attack"
   - Click "💾 Lưu Cài Đặt"

## 🎮 Cách sử dụng

1. **Mở trang game**: Vào `https://hoathinh3d.gg/hoang-vuc`
2. **Bật extension**: Mở popup và bật toggle
3. **Chơi game bình thường**: Extension sẽ tự động hoạt động khi boss xuất hiện
4. **Xem logs**: Mở popup để xem logs realtime

## ⚙️ Cài đặt nâng cao

- **URL Target**: Có thể thay đổi URL khác nếu game chuyển domain
- **Interval**: Từ 5-600 giây, mặc định 600 giây
- **Test**: Dùng nút "🧪 Test" để kiểm tra extension hoạt động

## 🔧 Troubleshooting

### Extension không hoạt động?
1. Kiểm tra extension đã được load chưa
2. Refresh trang web 
3. Mở popup và bật lại toggle
4. Xem logs để debug

### Không tìm thấy popup boss?
- Đảm bảo popup có đúng `id="boss-damage-screen"`
- Kiểm tra thuộc tính `style="display: block"`

### Không tìm thấy nút attack?
- Đảm bảo nút có class `attack-button`
- Có thuộc tính `onclick="attackBoss()"`
- Nút không bị disabled

## 🛡️ Bảo mật

- Extension chỉ hoạt động trên domain `hoathinh3d.gg`
- Không thu thập data cá nhân
- Chỉ đọc/click elements trên trang web
- Source code mở, có thể review

## 📝 Ghi chú

- Extension tuân thủ Manifest V3 của Chrome
- Hoạt động với tất cả profile Chrome
- Không cần refresh browser khi cài đặt
- Auto restart khi thay đổi settings

## 🐛 Báo lỗi

Nếu có lỗi, hãy:
1. Mở DevTools (F12)
2. Xem tab Console
3. Chụp ảnh logs và gửi feedback

---
**Chúc bạn chơi game vui vẻ! ⚔️🎮**