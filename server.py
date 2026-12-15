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
import json
import os
import socket
import threading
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
import time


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
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def write_json(path: Path, data):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(path)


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

    def do_GET(self):
        path = self.path.split("?")[0]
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
