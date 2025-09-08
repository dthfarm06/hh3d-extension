import json
import requests
import re

def parse_curl(file_path: str):
    """Parse curl request từ file txt"""
    with open(file_path, "r", encoding="utf-8") as f:
        curl_text = f.read()

    # Lấy URL
    url_match = re.search(r"curl '([^']+)'", curl_text)
    url = url_match.group(1) if url_match else None

    # Lấy headers
    headers = {}
    for h in re.findall(r"-H '([^']+)'", curl_text):
        if ":" in h:
            key, value = h.split(":", 1)
            headers[key.strip()] = value.strip()

    # Lấy cookies
    cookies = {}
    cookie_match = re.search(r"-b '([^']+)'", curl_text)
    if cookie_match:
        cookie_str = cookie_match.group(1)
        for c in cookie_str.split("; "):
            if "=" in c:
                k, v = c.split("=", 1)
                cookies[k] = v

    # Lấy payload JSON
    data_match = re.search(r"--data-raw \$'([^']+)'", curl_text, re.S)
    data_json = json.loads(data_match.group(1)) if data_match else {}

    return url, headers, cookies, data_json


def main():
    # Parse curl request từ file
    url, headers, cookies, base_payload = parse_curl("request.txt")

    # Load danh sách room_id từ JSON
    with open("wedding_room_ids.json", "r", encoding="utf-8") as f:
        wedding_room_ids = json.load(f)

    for room_id in wedding_room_ids:
        payload = base_payload.copy()
        payload["wedding_room_id"] = room_id  # Thay ID động

        response = requests.post(url, headers=headers, cookies=cookies, json=payload)

        print(f"Room ID {room_id}: {response.status_code}")

    try:
        # Parse response JSON và in ra tiếng Việt
        resp_json = response.json()
        print("Response:", json.dumps(resp_json, ensure_ascii=False))
    except Exception:
        # Nếu không phải JSON thì in thô, nhưng decode để hiển thị Unicode
        print("Response:", response.text.encode("utf-8").decode("unicode_escape"))


if __name__ == "__main__":
    main()
