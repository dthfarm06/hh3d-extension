# HH3D All Tabs Opener - Chrome Extension

Chrome extension để mở nhiều tabs từ URL gốc với các đường dẫn được cấu hình sẵn.

## Tính năng chính

- ✅ Lưu URL gốc để sử dụng lâu dài
- ✅ Quản lý danh sách các đường dẫn con
- ✅ Mở tất cả tabs với một click
- ✅ Thêm/xóa đường dẫn động
- ✅ Giao diện thân thiện với người dùng
- ✅ Lưu trữ cài đặt tự động

## Cách cài đặt

### 1. Tải extension
- Clone hoặc tải về thư mục `hh3d-alltabs`

### 2. Cài đặt vào Chrome
1. Mở Chrome và vào `chrome://extensions/`
2. Bật "Developer mode" ở góc trên bên phải
3. Click "Load unpacked" 
4. Chọn thư mục `hh3d-alltabs`
5. Extension sẽ xuất hiện trong thanh công cụ

### 3. Tạo icon (tùy chọn)
Extension cần các icon với kích thước:
- `icons/icon16.png` (16x16px)
- `icons/icon32.png` (32x32px) 
- `icons/icon48.png` (48x48px)
- `icons/icon128.png` (128x128px)

Tạo thư mục `icons` và thêm các file icon vào đó.

## Cách sử dụng

### Bước 1: Cấu hình URL gốc
1. Click vào icon extension trên thanh công cụ
2. Nhập URL gốc (ví dụ: `https://hoathinh3d.gg`)
3. Click "Lưu URL"

### Bước 2: Quản lý đường dẫn
- Extension có sẵn một số đường dẫn mặc định:
  - `khoang-mach`
  - `truyen-tranh`
  - `phim-hoat-hinh`
  - `game-online`
  - `tin-tuc`

- Để thêm đường dẫn mới:
  1. Nhập đường dẫn vào ô "Nhập đường dẫn mới"
  2. Click "Thêm"

- Để xóa đường dẫn:
  1. Click nút "×" bên cạnh đường dẫn muốn xóa

### Bước 3: Mở tất cả tabs
1. Click "Mở tất cả tabs"
2. Extension sẽ mở tất cả URLs:
   - `https://hoathinh3d.gg/khoang-mach`
   - `https://hoathinh3d.gg/truyen-tranh`
   - `https://hoathinh3d.gg/phim-hoat-hinh`
   - ... (và các đường dẫn khác)

## Ví dụ sử dụng

```
URL gốc: https://hoathinh3d.gg
Đường dẫn: khoang-mach
→ Mở: https://hoathinh3d.gg/khoang-mach

URL gốc: https://example.com
Đường dẫn: blog
→ Mở: https://example.com/blog
```

## Cấu trúc file

```
hh3d-alltabs/
├── manifest.json          # Cấu hình extension
├── popup.html             # Giao diện popup
├── popup.js               # Logic JavaScript
├── styles.css             # CSS styling
├── icons/                 # Thư mục icons (tạo thêm)
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md              # File hướng dẫn này
```

## Permissions

Extension yêu cầu các quyền sau:
- `tabs`: Để mở tabs mới
- `storage`: Để lưu URL và đường dẫn

## Troubleshooting

### Extension không hiển thị
- Kiểm tra xem đã bật "Developer mode" chưa
- Reload extension trong `chrome://extensions/`

### Không mở được tabs
- Kiểm tra URL gốc có hợp lệ không
- Đảm bảo có ít nhất một đường dẫn trong danh sách

### Không lưu được cài đặt
- Kiểm tra quyền `storage` đã được cấp
- Thử xóa và cài lại extension

## Tùy chỉnh

### Thêm đường dẫn mặc định
Sửa file `popup.js`, tìm và thay đổi:

```javascript
const DEFAULT_PATHS = [
    'khoang-mach',
    'truyen-tranh',
    'phim-hoat-hinh',
    'game-online',
    'tin-tuc',
    // Thêm đường dẫn mới ở đây
    'duong-dan-moi'
];
```

### Thay đổi giao diện
Sửa file `styles.css` để tùy chỉnh màu sắc và layout.

## Phát triển

### Yêu cầu
- Chrome browser
- Kiến thức cơ bản về HTML, CSS, JavaScript
- Chrome Extension API

### Debug
- Mở DevTools trong popup: Right-click popup → Inspect
- Xem console logs và errors
- Test trên nhiều URLs khác nhau

## License

MIT License - Tự do sử dụng và chỉnh sửa.

## Hỗ trợ

Nếu gặp vấn đề, hãy:
1. Kiểm tra console errors
2. Thử reload extension
3. Đảm bảo URLs hợp lệ
4. Kiểm tra permissions

---

**Chúc bạn sử dụng extension hiệu quả! 🚀**