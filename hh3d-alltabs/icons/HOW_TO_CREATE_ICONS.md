# Hướng dẫn tạo Icons cho Extension

Extension cần các file icon PNG với các kích thước sau:
- icon16.png (16x16 pixels)
- icon32.png (32x32 pixels)  
- icon48.png (48x48 pixels)
- icon128.png (128x128 pixels)

## Cách tạo icons từ file SVG có sẵn:

### Phương pháp 1: Sử dụng online converter
1. Mở file `icon.svg` trong workspace
2. Truy cập trang web: https://convertio.co/svg-png/
3. Upload file `icon.svg`
4. Chọn output format là PNG
5. Tải về và resize thành các kích thước cần thiết

### Phương pháp 2: Sử dụng Photoshop/GIMP
1. Mở `icon.svg` trong Photoshop/GIMP
2. Tạo 4 file với kích thước:
   - 16x16px → lưu thành `icon16.png`
   - 32x32px → lưu thành `icon32.png`
   - 48x48px → lưu thành `icon48.png`
   - 128x128px → lưu thành `icon128.png`
3. Đặt tất cả file vào thư mục `icons/`

### Phương pháp 3: Sử dụng command line (nếu có ImageMagick)
```bash
# Tạo các kích thước khác nhau
magick icon.svg -resize 16x16 icons/icon16.png
magick icon.svg -resize 32x32 icons/icon32.png
magick icon.svg -resize 48x48 icons/icon48.png
magick icon.svg -resize 128x128 icons/icon128.png
```

## Lưu ý:
- Extension vẫn hoạt động được mà không cần icons, nhưng sẽ hiển thị icon mặc định
- Icons giúp extension trông chuyên nghiệp hơn
- Đảm bảo icons có background trong suốt hoặc màu phù hợp