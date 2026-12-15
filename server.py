#!/usr/bin/env python3
"""
LumaSpeak — Flagship Live Sync, Couple Chat & Free Auto-Translate Server
========================================================================
Zero external dependencies (Python 3 stdlib only):
- Serves the LumaSpeak web app on 0.0.0.0:8091 (Mac + Phone over Wi-Fi)
- GET/POST /api/state     -> Simultaneous per-profile progress sync (data/progress.json)
- GET/POST /api/chat      -> Shared couple chat messages (data/chat.json)
- POST     /api/translate -> Free RU <-> VI <-> EN translation (no API key needed!)
"""
from __future__ import annotations

import argparse
import hashlib
import hmac
import http.cookies
import json
import os
import socket
import threading
import time
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
STATE_FILE = DATA_DIR / "progress.json"
CHAT_FILE = DATA_DIR / "chat.json"
LOCK = threading.Lock()
PRESENCE: dict[str, dict] = {}
ACCESS_CODE = os.environ.get("ACCESS_CODE", "").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "").strip()
TG_BOT_TOKEN = os.environ.get("TG_BOT_TOKEN", "").strip()
TG_CHAT_ALEX = os.environ.get("TG_CHAT_ALEX", "").strip()
TG_CHAT_MIU = os.environ.get("TG_CHAT_MIU", "").strip()
MEM_CACHE: dict[str, object] = {}


def send_telegram_notify(target_profile_id: str, text: str):
    if not TG_BOT_TOKEN:
        return
    chat_id = TG_CHAT_ALEX if target_profile_id == "p1" else TG_CHAT_MIU if target_profile_id == "p2" else ""
    if not chat_id:
        return
    try:
        url = f"https://api.telegram.org/bot{TG_BOT_TOKEN}/sendMessage"
        payload = json.dumps({
            "chat_id": chat_id,
            "text": text,
            "disable_web_page_preview": True
        }, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            method="POST",
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=5):
            pass
    except Exception:
        pass


def supabase_enabled() -> bool:
    return bool(SUPABASE_URL and SUPABASE_KEY)


def supabase_headers(extra: dict | None = None) -> dict:
    headers = {"apikey": SUPABASE_KEY}
    # Legacy JWT keys (eyJ...) also use Authorization Bearer; new sb_secret_/sb_publishable_ keys use apikey only
    if SUPABASE_KEY.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {SUPABASE_KEY}"
    if extra:
        headers.update(extra)
    return headers


def supabase_get(key: str):
    if not supabase_enabled():
        return None
    try:
        url = f"{SUPABASE_URL}/rest/v1/lumaspeak_kv?key=eq.{urllib.parse.quote(key)}&select=value"
        req = urllib.request.Request(url, headers=supabase_headers({"Accept": "application/json"}))
        with urllib.request.urlopen(req, timeout=6) as resp:
            rows = json.loads(resp.read().decode("utf-8"))
            if isinstance(rows, list) and rows:
                return rows[0].get("value")
    except Exception:
        pass
    return None


def supabase_set(key: str, value):
    if not supabase_enabled():
        return
    try:
        url = f"{SUPABASE_URL}/rest/v1/lumaspeak_kv"
        payload = json.dumps({"key": key, "value": value}, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            method="POST",
            headers=supabase_headers({
                "Content-Type": "application/json",
                "Prefer": "resolution=merge-duplicates",
            }),
        )
        with urllib.request.urlopen(req, timeout=6):
            pass
    except Exception:
        pass


def expected_auth_token() -> str:
    if not ACCESS_CODE:
        return ""
    return hmac.new(ACCESS_CODE.encode("utf-8"), b"lumaspeak-auth-v1", hashlib.sha256).hexdigest()


LOCK_SCREEN_HTML = """<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LumaSpeak — Private Access</title>
  <link rel="icon" type="image/svg+xml" href="/assets/icon.svg" />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;
      font-family:'Plus Jakarta Sans',-apple-system,sans-serif;background:#0B0E14;color:#F8FAFC;
      background-image:radial-gradient(ellipse 60% 45% at 50% 0%,rgba(225,29,72,.18),transparent 70%)}
    .card{width:100%;max-width:400px;background:#141923;border:1px solid #252F42;border-radius:24px;
      padding:32px 28px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.5)}
    .logo{width:54px;height:54px;border-radius:15px;margin-bottom:14px;box-shadow:0 8px 24px rgba(225,29,72,.35)}
    h1{margin:0 0 6px;font-size:22px;font-weight:800;letter-spacing:-.4px}
    h1 span{color:#F43F5E}
    p{margin:0 0 22px;font-size:13.5px;color:#94A3B8;line-height:1.5}
    input{width:100%;padding:13px 15px;border-radius:13px;border:1.5px solid #252F42;background:#1C2333;
      color:#F8FAFC;font-family:inherit;font-size:15px;font-weight:600;outline:none;margin-bottom:12px}
    input:focus{border-color:#F43F5E;box-shadow:0 0 0 4px rgba(244,63,94,.16)}
    button{width:100%;padding:13px;border:none;border-radius:13px;background:#E11D48;color:#fff;
      font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;box-shadow:0 4px 0 #BE123C}
    button:active{transform:translateY(2px);box-shadow:0 1px 0 #BE123C}
    .err{color:#FDA4AF;font-size:13px;font-weight:600;margin-top:12px;min-height:18px}
  </style>
</head>
<body>
  <form class="card" id="f">
    <img src="/assets/icon.svg" alt="LumaSpeak" class="logo" />
    <h1>Luma<span>Speak</span></h1>
    <p>Закрытый доступ для Alex &amp; Miu<br/>Quyền truy cập riêng tư</p>
    <input type="password" id="code" placeholder="Пароль / Mật khẩu..." autocomplete="current-password" required autofocus />
    <button type="submit">Войти / Đăng nhập</button>
    <div class="err" id="err"></div>
  </form>
  <script>
    document.getElementById('f').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = document.getElementById('err');
      err.textContent = '';
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ code: document.getElementById('code').value })
      });
      if (res.ok) location.reload();
      else err.textContent = 'Неверный пароль / Sai mật khẩu';
    });
  </script>
</body>
</html>"""


def merge_roots(existing: dict | None, incoming: dict | None) -> dict:
    if not existing:
        return incoming or {}
    if not incoming:
        return existing

    merged = dict(existing)
    merged["version"] = max(existing.get("version", 2), incoming.get("version", 2))

    # Merge custom lessons
    custom_map = {l["id"]: l for l in existing.get("customLessons", []) if isinstance(l, dict) and l.get("id")}
    for l in incoming.get("customLessons", []):
        if isinstance(l, dict) and l.get("id"):
            custom_map[l["id"]] = l
    merged["customLessons"] = list(custom_map.values())

    # Merge shared duo progress (union of completed steps per duo lesson!)
    ex_duo = existing.get("duoProgress", {})
    in_duo = incoming.get("duoProgress", {})
    merged_duo = dict(ex_duo)
    for lid, in_val in in_duo.items():
        if lid not in merged_duo:
            merged_duo[lid] = in_val
        else:
            ex_steps = set(merged_duo[lid].get("completedSteps", []))
            in_steps = set(in_val.get("completedSteps", []))
            merged_duo[lid] = {
                "completedSteps": sorted(ex_steps | in_steps),
                "completed": bool(merged_duo[lid].get("completed") or in_val.get("completed")),
                "updatedAt": max(merged_duo[lid].get("updatedAt", 0), in_val.get("updatedAt", 0)),
            }
    merged["duoProgress"] = merged_duo

    # Merge each profile independently by updatedAt
    ex_profiles = existing.get("profiles", {})
    in_profiles = incoming.get("profiles", {})
    merged_profiles = dict(ex_profiles)

    for pid, in_prof in in_profiles.items():
        if pid not in merged_profiles:
            merged_profiles[pid] = in_prof
            continue
        ex_prof = merged_profiles[pid]
        ex_ts = ex_prof.get("updatedAt", 0) or 0
        in_ts = in_prof.get("updatedAt", 0) or 0
        if in_ts > ex_ts or (in_ts == ex_ts and (in_prof.get("xp", 0) >= ex_prof.get("xp", 0))):
            merged_profiles[pid] = in_prof

    merged["profiles"] = merged_profiles
    return merged


def read_json(path: Path, default):
    kv_key = "state" if path == STATE_FILE else "chat"
    if kv_key in MEM_CACHE:
        return MEM_CACHE[kv_key]
    if supabase_enabled():
        remote = supabase_get(kv_key)
        if remote is not None:
            MEM_CACHE[kv_key] = remote
            return remote
    if not path.exists():
        return default
    try:
        val = json.loads(path.read_text(encoding="utf-8"))
        MEM_CACHE[kv_key] = val
        return val
    except Exception:
        return default


def write_json(path: Path, data):
    kv_key = "state" if path == STATE_FILE else "chat"
    MEM_CACHE[kv_key] = data
    try:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(path)
    except Exception:
        pass
    if supabase_enabled():
        threading.Thread(target=supabase_set, args=(kv_key, data), daemon=True).start()


def free_translate(text: str, source: str, target: str) -> str:
    """Free translation without any API key using public Google GTX + MyMemory fallback."""
    clean = (text or "").strip()
    if not clean or source == target:
        return clean

    # 1. Google Translate public GTX endpoint (fast, accurate RU <-> VI <-> EN, no key)
    try:
        q = urllib.parse.quote(clean)
        url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl={source}&tl={target}&dt=t&q={q}"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if isinstance(data, list) and data and isinstance(data[0], list):
                translated = "".join(part[0] for part in data[0] if part and part[0])
                if translated.strip():
                    return translated.strip()
    except Exception:
        pass

    # 2. MyMemory public free endpoint fallback
    try:
        q = urllib.parse.quote(clean)
        url = f"https://api.mymemory.translated.net/get?q={q}&langpair={source}|{target}"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            t_text = data.get("responseData", {}).get("translatedText", "")
            if t_text and "MYMEMORY WARNING" not in t_text.upper():
                return t_text.strip()
    except Exception:
        pass

    return ""


class LumaHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def send_json(self, code: int, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def is_authorized(self) -> bool:
        if not ACCESS_CODE:
            return True
        raw_cookie = self.headers.get("Cookie", "")
        if not raw_cookie:
            return False
        jar = http.cookies.SimpleCookie()
        try:
            jar.load(raw_cookie)
        except Exception:
            return False
        morsel = jar.get("luma_auth")
        if not morsel:
            return False
        return hmac.compare_digest(morsel.value, expected_auth_token())

    def send_lock_screen(self):
        body = LOCK_SCREEN_HTML.encode("utf-8")
        self.send_response(401)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path not in ("/assets/icon.svg", "/manifest.json") and not self.is_authorized():
            if path.startswith("/api/"):
                self.send_json(401, {"error": "Unauthorized"})
            else:
                self.send_lock_screen()
            return
        if path == "/api/state":
            with LOCK:
                data = read_json(STATE_FILE, {})
            self.send_json(200, data)
            return
        if path == "/api/chat":
            with LOCK:
                msgs = read_json(CHAT_FILE, [])
            self.send_json(200, {"messages": msgs[-120:]})
            return
        if path == "/api/presence":
            now = time.time()
            with LOCK:
                snap = {
                    pid: {
                        "online": (now - info.get("lastSeen", 0)) < 14,
                        "typing": bool(info.get("typing")) and (now - info.get("lastSeen", 0)) < 6,
                        "tab": info.get("tab", "home"),
                        "lastSeen": info.get("lastSeen", 0),
                    }
                    for pid, info in PRESENCE.items()
                }
            self.send_json(200, {"presence": snap})
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?")[0]
        if path == "/auth/login":
            try:
                body = self.read_body_json()
                code = (body.get("code") or "").strip()
                if ACCESS_CODE and hmac.compare_digest(code, ACCESS_CODE):
                    token = expected_auth_token()
                    resp = json.dumps({"ok": True}).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json; charset=utf-8")
                    self.send_header(
                        "Set-Cookie",
                        f"luma_auth={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000"
                    )
                    self.send_header("Content-Length", str(len(resp)))
                    self.end_headers()
                    self.wfile.write(resp)
                else:
                    self.send_json(401, {"error": "Invalid code"})
            except Exception as exc:
                self.send_json(400, {"error": str(exc)})
            return

        if not self.is_authorized():
            self.send_json(401, {"error": "Unauthorized"})
            return

        if path == "/api/state":
            try:
                incoming = self.read_body_json()
                if not isinstance(incoming, dict) or "profiles" not in incoming:
                    raise ValueError("Invalid state payload")
                with LOCK:
                    existing = read_json(STATE_FILE, None)
                    merged = merge_roots(existing, incoming)
                    write_json(STATE_FILE, merged)
                self.send_json(200, merged)
            except Exception as exc:
                self.send_json(400, {"error": str(exc)})
            return

        if path == "/api/chat":
            try:
                payload = self.read_body_json()
                with LOCK:
                    msgs = read_json(CHAT_FILE, [])
                    # Support toggling reaction on an existing message
                    if isinstance(payload, dict) and payload.get("action") == "react":
                        mid = payload.get("messageId")
                        reaction = payload.get("reaction")
                        pid = payload.get("profileId")
                        for m in msgs:
                            if m.get("id") == mid:
                                reacts = m.setdefault("reactions", {})
                                users = reacts.setdefault(reaction, [])
                                if pid in users:
                                    users.remove(pid)
                                else:
                                    users.append(pid)
                                break
                        write_json(CHAT_FILE, msgs)
                    elif isinstance(payload, dict) and payload.get("text"):
                        if not any(m.get("id") == payload.get("id") for m in msgs):
                            msgs.append(payload)
                            msgs = msgs[-200:]
                            write_json(CHAT_FILE, msgs)
                            # Push Telegram notification to the partner if configured
                            sender_id = payload.get("senderId")
                            target_id = "p2" if sender_id == "p1" else "p1"
                            sender_name = payload.get("senderName", "Partner")
                            orig = payload.get("text", "")
                            trans = payload.get("partnerTrans", "")
                            en = payload.get("enTrans", "")
                            tg_msg = f"LumaSpeak • {sender_name}:\n{orig}"
                            if trans:
                                tg_msg += f"\n→ {trans}"
                            if en:
                                tg_msg += f"\nEN: {en}"
                            threading.Thread(target=send_telegram_notify, args=(target_id, tg_msg), daemon=True).start()
                    else:
                        raise ValueError("Invalid chat payload")
                self.send_json(200, {"messages": msgs[-120:]})
            except Exception as exc:
                self.send_json(400, {"error": str(exc)})
            return

        if path == "/api/presence":
            try:
                info = self.read_body_json()
                pid = info.get("profileId")
                if pid:
                    now = time.time()
                    with LOCK:
                        PRESENCE[pid] = {
                            "lastSeen": now,
                            "typing": bool(info.get("typing", False)),
                            "tab": info.get("tab", "home"),
                        }
                        snap = {
                            k: {
                                "online": (now - v.get("lastSeen", 0)) < 14,
                                "typing": bool(v.get("typing")) and (now - v.get("lastSeen", 0)) < 6,
                                "tab": v.get("tab", "home"),
                                "lastSeen": v.get("lastSeen", 0),
                            }
                            for k, v in PRESENCE.items()
                        }
                    self.send_json(200, {"presence": snap})
                    return
                self.send_json(400, {"error": "Missing profileId"})
            except Exception as exc:
                self.send_json(400, {"error": str(exc)})
            return

        if path == "/api/translate":
            try:
                req_data = self.read_body_json()
                text = req_data.get("text", "")
                source = req_data.get("source", "auto")
                target = req_data.get("target", "en")
                translated = free_translate(text, source, target)
                self.send_json(200, {"translated": translated})
            except Exception as exc:
                self.send_json(400, {"error": str(exc)})
            return

        self.send_response(404)
        self.end_headers()

    def log_message(self, format, *args):
        pass


def get_local_ip() -> str:
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "localhost"


def main():
    parser = argparse.ArgumentParser(description="LumaSpeak Flagship Server")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8091")))
    parser.add_argument("--host", default="0.0.0.0")
    args = parser.parse_args()

    ip = get_local_ip()
    server = ThreadingHTTPServer((args.host, args.port), LumaHandler)
    print(f"LumaSpeak Flagship Server running!")
    print(f"  Local:   http://localhost:{args.port}")
    print(f"  Wi-Fi:   http://{ip}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
