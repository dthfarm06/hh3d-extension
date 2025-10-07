# HH3D Khoang Mach Auto Extension

Extension Chrome tự động để nhận thưởng trên trang web HH3D.

## 🚀 Tính năng

- ✅ Chỉ hoạt động khi URL được chỉ định đang mở trên trình duyệt
- ✅ Tự động tìm modal với id = `user-modal` có `style="display: block;"`
- ✅ Tự động nhấn nút `reload-btn` trên modal
- ✅ Đợi 3 giây sau khi nhấn reload
- ✅ Tự động nhấn nút `claim-reward` với data-mine-id="68" và data-user-id="125020"
- ✅ Phát âm thanh khi thành công
- ✅ Logging đầy đủ cho tất cả hoạt động
- ✅ Giao diện popup để cấu hình và theo dõi

## 📁 Cấu trúc thư mục

```
hh3d-extension/
├── manifest.json          # Cấu hình extension
├── content.js            # Script chính xử lý logic
├── background.js         # Background service worker
├── popup.html           # Giao diện popup
├── popup.js             # Logic popup
├── sounds/
│   ├── khoangmach.mp3   # Âm thanh thành công
│   └── sound-manager.js # Quản lý âm thanh
├── icons/
│   ├── icon16.png       # Icon 16x16
│   ├── icon48.png       # Icon 48x48
│   └── icon128.png      # Icon 128x128
└── README.md            # Hướng dẫn này
```

## 🔧 Cài đặt

1. **Tải extension:**
   - Clone hoặc download thư mục này về máy

2. **Mở Chrome Extensions:**
   - Vào `chrome://extensions/`
   - Bật "Developer mode" (ở góc trên bên phải)

3. **Load extension:**
   - Nhấn "Load unpacked"
   - Chọn thư mục `hh3d-khoangmach`

4. **Cấu hình:**
   - Nhấn vào icon extension trên thanh công cụ
   - Nhập URL mục tiêu (ví dụ: `hh3d.com` hoặc domain của trang web)
   - Bật toggle "Kích hoạt Extension"
   - Nhấn "💾 Lưu cấu hình"

## 🎮 Cách sử dụng

1. **Tự động:**
   - Extension sẽ tự động chạy khi bạn truy cập URL đã cấu hình
   - Mỗi 5 phút extension sẽ kiểm tra modal và thực hiện các bước tự động

2. **Thủ công:**
   - Mở popup extension
   - Nhấn "🧪 Test thủ công" để chạy ngay lập tức

3. **Theo dõi:**
   - Xem logs trong popup để biết trạng thái
   - Kiểm tra Console (F12) để xem logs chi tiết

## 📋 Logs và Debug

Extension cung cấp logging đầy đủ:

- **Popup logs:** Hiển thị trong giao diện popup
- **Console logs:** Xem trong DevTools (F12) với prefix `[HH3D Extension]`
- **Background logs:** Xem trong `chrome://extensions/` > Extension details > Service worker

### Các log quan trọng:

```
[HH3D Extension] Content script loaded on: [URL]
[HH3D Extension] URL matches! Starting auto clicker...
[HH3D Extension] Modal found with display style: block
[HH3D Extension] Found reload button: [element]
[HH3D Extension] Clicked reload button! Waiting 3 seconds...
[HH3D Extension] Found exact claim reward button: [element]
[HH3D Extension] Clicked claim reward button successfully!
[HH3D Extension] Success sound played
```

## ⚙️ Cấu hình chi tiết

### Target URL
- Chỉ cần nhập domain hoặc một phần URL
- Ví dụ: `hh3d.com`, `game.example.com`, hoặc `localhost:3000`
- Extension sẽ kiểm tra URL hiện tại có chứa chuỗi này không

### Elements được tìm
1. **Modal:** `#user-modal` với `style="display: block;"`
2. **Reload button:** `.reload-btn`, `#reload-btn`, hoặc button có `onclick*="reload"`
3. **Claim button:** `button.claim-reward[data-mine-id="68"][data-user-id="125020"]`

## 🔧 Troubleshooting

### Extension không hoạt động:
1. Kiểm tra URL đã được cấu hình đúng chưa
2. Kiểm tra extension có được bật không
3. Reload trang web
4. Xem logs trong popup và console

### Không tìm thấy elements:
1. Kiểm tra DOM của trang web có đúng cấu trúc không
2. Có thể các element được load bằng JavaScript muộn
3. Xem logs để biết lý do cụ thể

### Permission errors:
1. Đảm bảo extension có đủ permissions trong manifest
2. Reload extension trong `chrome://extensions/`

## 🎵 Âm thanh

Extension phát âm thanh `khoangmach.mp3` khi thành công. Nếu không nghe được:
1. Kiểm tra file âm thanh có tồn tại không
2. Kiểm tra Chrome có bật âm thanh không
3. Xem console có lỗi về audio không

## 📝 Lưu ý

- Extension **chỉ hoạt động trên profile được cài đặt**
- Mỗi profile có cấu hình và storage **độc lập**
- Extension chỉ hoạt động trên tab active có URL khớp
- Interval kiểm tra: 5 phút (300 giây)
- Thời gian đợi sau khi nhấn reload: 3 giây
- Extension tuân thủ Chrome Extension Manifest V3

## 👤 Profile Management

- Extension tự động tạo **Profile ID duy nhất** cho mỗi profile
- Hiển thị Profile ID trong popup để dễ nhận biết
- Cấu hình URL và settings **không chia sẻ** giữa các profile
- Muốn sử dụng trên profile khác → cần cài đặt và cấu hình riêng

## 🐛 Báo lỗi

Nếu gặp lỗi, hãy:
1. Mở DevTools (F12)
2. Kiểm tra Console có lỗi gì
3. Kiểm tra logs trong popup
4. Chụp ảnh màn hình và gửi kèm logs

## 📄 License

MIT License - Sử dụng tự do cho mục đích cá nhân và thương mại.