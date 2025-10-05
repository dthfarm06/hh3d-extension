# HH3D Auto Chest Opener Extension

Chrome Extension tự động mở rương trong game HH3D theo thứ tự ưu tiên.

## Tính năng

- ✅ Chỉ hoạt động khi URL được chỉ định đang mở (tab có thể inactive)
- ✅ Tự động tìm và click vào các rương theo thứ tự ưu tiên:
  1. **Phàm Giới** (`pham-gioi-closed.png`) → Đợi 10 phút → Tiếp tục
  2. **Thiên Cơ** (`thien-co-closed.png`) → Đợi 10 phút → Tiếp tục  
  3. **Địa Nguyên** (`dia-nguyen-closed.png`) → Đợi 10 phút → Tiếp tục
  4. **Chí Tôn** (`chi-ton-closed.png`) → Kết thúc
- ✅ Nút "Chạy ngay" để bỏ qua thời gian chờ
- ✅ Giao diện trực quan hiển thị trạng thái và thời gian còn lại
- ✅ Lưu trạng thái khi restart browser

## Cài đặt

### Bước 1: Chuẩn bị Extension
1. Tải về hoặc clone thư mục extension này
2. Đảm bảo có đầy đủ các file:
   - `manifest.json`
   - `popup.html`
   - `popup.js`
   - `background.js`
   - `content.js`
   - Thư mục `images/` với các icon

### Bước 2: Load Extension vào Chrome
1. Mở Chrome và gõ `chrome://extensions/`
2. Bật **Developer mode** (góc trên bên phải)
3. Click **"Load unpacked"**
4. Chọn thư mục chứa extension
5. Extension sẽ xuất hiện trong danh sách

### Bước 3: Cấu hình
1. Click vào icon extension trên thanh công cụ
2. Nhập URL của trang web game (ví dụ: `https://example.com`)
3. Click **"Bắt đầu"**

## Sử dụng

### Bắt đầu Auto Chest
1. Mở trang web game trong một tab
2. Click icon extension
3. Nhập URL trang web
4. Click **"Bắt đầu"**

### Các nút điều khiển
- **🎮 Bắt đầu**: Khởi động quá trình tự động
- **⚡ Chạy ngay**: Bỏ qua thời gian chờ, chạy kiểm tra ngay lập tức
- **🛑 Dừng lại**: Dừng hoàn toàn quá trình

### Trạng thái hiển thị
- **🟢 Đang chạy**: Extension đang kiểm tra trang web
- **🟡 Đang chờ**: Extension đang đếm ngược thời gian chờ
- **🔴 Đã dừng**: Extension không hoạt động

## Cách hoạt động

1. **Kiểm tra URL**: Extension chỉ hoạt động khi có tab chứa URL đã cấu hình
2. **Tìm rương**: Quét trang web tìm các ảnh rương theo thứ tự ưu tiên
3. **Click rương**: Tự động click vào rương đầu tiên tìm thấy
4. **Chờ đợi**: 
   - Phàm Giới, Thiên Cơ, Địa Nguyên: Đợi 10 phút rồi tiếp tục
   - Chí Tôn: Kết thúc quá trình
5. **Lặp lại**: Quay lại bước 2 cho đến khi tìm thấy rương Chí Tôn

## Cấu trúc HTML mong đợi

Extension tìm kiếm cấu trúc HTML như sau:

```html
<div class="chest-progress-container">
    <div class="chest-box" data-id="1" id="chest-1">
        <img src="/path/to/pham-gioi-closed.png" alt="Phàm Giới">
        <p class="chest-label">Phàm Giới</p>
    </div>
    <!-- Các rương khác... -->
</div>
```

## Xử lý sự cố

### Extension không hoạt động
1. Kiểm tra URL đã nhập đúng chưa
2. Đảm bảo trang web đã load hoàn tất
3. Kiểm tra Console (F12) để xem log lỗi

### Không tìm thấy rương
1. Kiểm tra cấu trúc HTML trang web có đúng không
2. Kiểm tra tên file ảnh có chính xác không
3. Đảm bảo ảnh đã load hoàn tất

### Click không hoạt động
1. Kiểm tra element có thể click được không
2. Có thể cần chỉnh sửa logic click trong `background.js`

## Phát triển

### Cấu trúc file
```
hh3d-extension/
├── manifest.json          # Cấu hình extension
├── popup.html             # Giao diện popup
├── popup.js               # Logic popup
├── background.js          # Service worker chính  
├── content.js             # Script chạy trên trang web
├── images/                # Icon extension
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── chi-ton-close.png
└── README.md
```

### Tùy chỉnh thời gian chờ
Sửa mảng `CHEST_PRIORITY` trong `background.js`:

```javascript
const CHEST_PRIORITY = [
    { name: 'pham-gioi-closed.png', label: 'Phàm Giới', waitTime: 600 }, // 10 phút
    { name: 'thien-co-closed.png', label: 'Thiên Cơ', waitTime: 600 },   // 10 phút  
    { name: 'dia-nguyen-closed.png', label: 'Địa Nguyên', waitTime: 600 }, // 10 phút
    { name: 'chi-ton-closed.png', label: 'Chí Tôn', waitTime: 0 }        // Kết thúc
];
```

## Lưu ý bảo mật

- Extension chỉ chạy trên các trang web bạn chỉ định
- Không thu thập dữ liệu cá nhân
- Tất cả dữ liệu lưu trữ cục bộ trong Chrome

## Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. Console của extension (F12 → Extension tab)
2. Log trong background script  
3. Cấu trúc HTML trang web đích

---

**Phiên bản**: 1.0  
**Tương thích**: Chrome 88+  
**Manifest**: Version 3