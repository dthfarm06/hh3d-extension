import requests
import json
import time
from datetime import datetime

def log(msg: str):
    """Print message with timestamp."""
    print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {msg}")

def main():
    url = "https://hoathinh3d.lol/wp-content/themes/halimmovies-child/hh3d-ajax.php"

    # Đọc nội dung file phuc_loi_duong.txt
    with open("phuc_loi_duong.txt", "r", encoding="utf-8") as f:
        raw_request = f.read()

    # Lấy headers từ file (ở đây trích xuất thủ công các key quan trọng)
    headers = {
        "accept": "application/json, text/javascript, */*; q=0.01",
        "accept-language": "en-US,en;q=0.9,vi;q=0.8,ja;q=0.7",
        "cache-control": "no-cache",
        "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
        "origin": "https://hoathinh3d.lol",
        "pragma": "no-cache",
        "priority": "u=1, i",
        "referer": "https://hoathinh3d.lol/phuc-loi-duong?t=cfb12",
        "sec-ch-ua": '"Google Chrome";v="137", "Chromium";v="137", "Not/A)Brand";v="24"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"Windows"',
        "sec-fetch-dest": "empty",
        "sec-fetch-mode": "cors",
        "sec-fetch-site": "same-origin",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
        "x-requested-with": "XMLHttpRequest",
    }

    # Lấy cookie từ file (copy nguyên chuỗi sau -b '...')
    cookies = {}
    for line in raw_request.splitlines():
        if line.strip().startswith("-b "):
            cookie_str = line.split(" ", 1)[1].strip().strip("'")
            for c in cookie_str.split("; "):
                k, v = c.split("=", 1)
                cookies[k] = v

    # Biến đếm số rương đã mở rồi
    opened_count = 0

    chest_id = 1
    while chest_id <= 4:
        data = {
            "action": "open_chest_pl",
            "security": "f64c1ade12",  # giá trị security lấy từ request gốc
            "chest_id": chest_id,
        }

        try:
            resp = requests.post(url, headers=headers, cookies=cookies, data=data, timeout=15)
            resp.raise_for_status()
            result = resp.json()
            msg = result.get("data", {}).get("message", "")

            log(f"=== Kết quả chest_id={chest_id} ===")
            print(json.dumps(result, ensure_ascii=False, indent=2))

            if msg.strip() == "Chưa đến thời gian lần mở kế tiếp":
                log("⏳ Đang chờ 30 phút để thử lại cùng chest_id...")
                time.sleep(30 * 60)
                continue  # thử lại cùng chest_id

            if msg.strip() == "Rương này đã mở rồi.":
                opened_count += 1

        except Exception as e:
            log(f"Chest {chest_id}: Lỗi khi request -> {e}")

        # Sang chest_id tiếp theo nếu không bị delay
        chest_id += 1

    # Kiểm tra nếu cả 4 rương đều đã mở
    if opened_count == 4:
        log("✅ Cả 4 rương đều đã mở rồi. Kết thúc chương trình.")
    else:
        log("🔔 Chương trình đã chạy xong.")

if __name__ == "__main__":
    main()
