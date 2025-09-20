import json
import re
import time
import datetime
import requests
from typing import Tuple, Dict, Any, Optional, Union

REQUEST_TXT = "request.txt"
ROOM_IDS_JSON = "wedding_room_ids.json"
LOG_FILE = "wedding_bless_log.txt"
CHECK_BASE_URL = "https://hoathinh3d.lol/phong-cuoi?id={id}"
CHECK_INTERVAL_SECONDS = 600  # 10 minutes

def load_current_id(path: str) -> int:
    """
    Load the current wedding_room_id from JSON file.
    Supports:
      - an integer (e.g., 963)
      - an array (e.g., [963] or [963, 964]) -> use the first element
    """
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    if isinstance(data, list) and data:
        return int(data[0])
    if isinstance(data, int):
        return int(data)
    raise ValueError("wedding_room_ids.json must be an int or a non-empty array.")

def save_id(path: str, id_value: int) -> None:
    """
    Persist the id value back to JSON as a single-element array: [id_value].
    """
    with open(path, "w", encoding="utf-8") as f:
        json.dump([id_value], f, ensure_ascii=False, indent=2)

def parse_curl(file_path: str) -> Tuple[str, Dict[str, str], Dict[str, str], Dict[str, Any]]:
    """
    Parse a curl request from a text file, extracting:
      - URL
      - headers (-H)
      - cookies (-b)
      - JSON payload (--data-raw / --data)
    Returns: (url, headers, cookies, payload_json)
    """
    with open(file_path, "r", encoding="utf-8") as f:
        curl_text = f.read()

    # URL
    url_match = re.search(r"curl\s+'([^']+)'", curl_text)
    if not url_match:
        raise ValueError("Could not find URL in request.txt")
    url = url_match.group(1)

    # Headers
    headers: Dict[str, str] = {}
    for h in re.findall(r"-H\s+'([^']+)'", curl_text):
        if ":" in h:
            k, v = h.split(":", 1)
            headers[k.strip()] = v.strip()

    # Cookies
    cookies: Dict[str, str] = {}
    cookie_match = re.search(r"-b\s+'([^']+)'", curl_text)
    if cookie_match:
        cookie_str = cookie_match.group(1)
        for c in cookie_str.split("; "):
            if "=" in c:
                ck, cv = c.split("=", 1)
                cookies[ck] = cv

    # Payload: support several notations
    data_json: Dict[str, Any] = {}
    for pat in (r"--data-raw\s+\$'([^']+)'", r"--data-raw\s+'([^']+)'", r"--data\s+'([^']+)'"):
        m = re.search(pat, curl_text, re.S)
        if m:
            data_json = json.loads(m.group(1))
            break

    return url, headers, cookies, data_json

def update_referer_header(headers: Dict[str, str], room_id: int) -> None:
    """
    Update the Referer header's id parameter to the current room_id if present.
    This keeps the request closer to a real browser flow.
    """
    ref = headers.get("referer")
    if not ref:
        return
    new_ref = re.sub(r"(id=)\d+", rf"\g<1>{room_id}", ref)
    headers["referer"] = new_ref

def check_room_exists(room_id: int, timeout: int = 15) -> bool:
    """
    Return True if the wedding room page responds with HTTP 200.
    """
    url = CHECK_BASE_URL.format(id=room_id)
    try:
        resp = requests.get(
            url,
            headers={
                "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                              "AppleWebKit/537.36 (KHTML, like Gecko) "
                              "Chrome/137.0.0.0 Safari/537.36"
            },
            timeout=timeout,
        )
        return resp.status_code == 200
    except requests.RequestException:
        return False

def send_blessing_from_request_txt(
    room_id: int,
    request_txt: str = REQUEST_TXT,
    timeout: int = 30
) -> Tuple[int, Optional[Dict[str, Any]], str]:
    """
    Send the blessing POST using request.txt as the template:
      - Parse url/headers/cookies/payload
      - Override payload['wedding_room_id'] = room_id
      - Update Referer header to include current id
      - POST and return (status_code, response_json_if_any, response_text)
    """
    url, headers, cookies, base_payload = parse_curl(request_txt)

    # Prepare payload and headers
    payload = dict(base_payload)
    payload["wedding_room_id"] = room_id
    update_referer_header(headers, room_id)

    try:
        resp = requests.post(url, headers=headers, cookies=cookies, json=payload, timeout=timeout)
        try:
            resp_json = resp.json()
        except ValueError:
            resp_json = None
        return resp.status_code, resp_json, resp.text
    except requests.RequestException as e:
        return 0, None, f"RequestException: {e}"

def log_line(text: str) -> None:
    """
    Append a line with timestamp to LOG_FILE and print to console.
    """
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts}] {text}\n"
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(line)
    print(line, end="")

def main() -> None:
    """
    New logic (as requested):
      - Always load the current id from wedding_room_ids.json on each cycle.
      - If the page for current id does NOT exist (404): DO NOT change the file. Sleep 10 minutes, repeat.
      - If the page exists:
          * Try to send the blessing.
          * Only when POST returns success (HTTP 200), advance the id in the file to current_id + 1.
          * Immediately loop again to check the new current id.
              - If this new id does NOT exist, DO NOT advance further; keep it in the file and wait 10 minutes.
              - Keep waiting (and keep the same id in the file) until it exists.
    """
    log_line("Watcher started. Checking every 10 minutes when room does NOT exist.")

    while True:
        try:
            current_id = load_current_id(ROOM_IDS_JSON)
        except Exception as e:
            log_line(f"ERROR load_current_id: {e}")
            time.sleep(CHECK_INTERVAL_SECONDS)
            continue

        # Step 1: Check existence of the current id
        exists = check_room_exists(current_id)
        if not exists:
            log_line(f"Room {current_id} NOT available. Will check again in 10 minutes.")
            time.sleep(CHECK_INTERVAL_SECONDS)
            continue

        # Step 2: If exists -> send request
        status_code, resp_json, resp_text = send_blessing_from_request_txt(current_id)

        # Build human-friendly response string
        if resp_json is not None:
            human = json.dumps(resp_json, ensure_ascii=False)
        else:
            try:
                human = resp_text.encode("utf-8").decode("unicode_escape")
            except Exception:
                human = resp_text

        log_line(f"Room {current_id}: status={status_code} response={human[:500]}")

        # Determine whether to advance
        advance = False
        if status_code == 200:
            advance = True
        elif resp_json:
            code = resp_json.get("code")
            if status_code == 403 and code == "wedding_expired":
                log_line(f"Room {current_id} expired. Advancing to next room.")
                advance = True
            elif status_code == 429 and code == "pending_blessing":
                log_line(f"Room {current_id} already blessed. Advancing to next room.")
                advance = True

        if advance:
            next_id = current_id + 1
            try:
                save_id(ROOM_IDS_JSON, next_id)
                log_line(f"Advanced to next room id: {next_id}")
            except Exception as e:
                log_line(f"ERROR save_id: {e}")
            # immediately continue to next id
            continue
        else:
            # stay on same id, wait 10 minutes
            time.sleep(CHECK_INTERVAL_SECONDS)



if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        log_line("Watcher stopped by user (Ctrl+C).")
