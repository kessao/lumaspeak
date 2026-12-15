#!/usr/bin/env python3
"""
Orange English — Студийная нейросетевая озвучка (Edge-TTS)
==========================================================
Генерирует чистые .mp3-файлы с естественным голосом носителя языка для всех
упражнений из встроенных уроков (src/data/lessons.js) или из импортированного JSON.

Сайт автоматически подхватит все файлы из assets/audio/<id>.mp3!

Установка (1 раз):
    pip3 install edge-tts

Запуск:
    python3 scripts/generate_audio.py
    # С британским голосом:
    python3 scripts/generate_audio.py --voice en-GB-RyanNeural
    # Для импортированного JSON-файла:
    python3 scripts/generate_audio.py --json imported-lessons.json
"""

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
LESSONS_FILES = [
    PROJECT_ROOT / "src" / "data" / "lessons_part1.js",
    PROJECT_ROOT / "src" / "data" / "lessons_part2.js",
]
AUDIO_DIR = PROJECT_ROOT / "assets" / "audio"

# Matches exercise objects: { id: 'l1-1', ..., en: 'I work here', ... }
EX_ID_EN_RE = re.compile(
    r"\{\s*id:\s*['\"]([^'\"]+)['\"][^}]*?\ben:\s*(?:'([^']+)'|\"([^\"]+)\")"
)


def extract_from_lessons_js() -> list[tuple[str, str]]:
    items: list[tuple[str, str]] = []
    for path in LESSONS_FILES:
        if not path.exists():
            continue
        text = path.read_text(encoding="utf-8")
        for match in EX_ID_EN_RE.finditer(text):
            ex_id = match.group(1)
            en_text = (match.group(2) or match.group(3) or "").replace("\\'", "'")
            if ex_id and en_text:
                items.append((ex_id, en_text))
    return items


def extract_from_json(json_path: Path) -> list[tuple[str, str]]:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    lessons = data if isinstance(data, list) else [data]
    items: list[tuple[str, str]] = []
    for lesson in lessons:
        for ex in lesson.get("exercises", []):
            if ex.get("id") and ex.get("en"):
                items.append((ex["id"], ex["en"]))
    return items


async def generate_all(items: list[tuple[str, str]], voice: str, overwrite: bool):
    try:
        import edge_tts
    except ImportError:
        print("Ошибка: не установлен edge-tts. Установи его командой:\n  pip3 install edge-tts", file=sys.stderr)
        sys.exit(1)

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(5)
    done = 0
    skipped = 0

    async def synth_one(ex_id: str, text: str):
        nonlocal done, skipped
        out_path = AUDIO_DIR / f"{ex_id}.mp3"
        if out_path.exists() and not overwrite:
            skipped += 1
            return
        async with sem:
            comm = edge_tts.Communicate(text=text, voice=voice)
            await comm.save(str(out_path))
            done += 1
            print(f"  [MP3] {ex_id}.mp3  <-  {text}")

    await asyncio.gather(*(synth_one(i, t) for i, t in items))
    print(f"\nГотово! Создано MP3: {done}, пропущено (уже были): {skipped}.")
    print(f"Файлы лежат в: {AUDIO_DIR}")
    print("Перезагрузи сайт — он автоматически начнёт проигрывать новую озвучку!")


def main():
    parser = argparse.ArgumentParser(description="Генератор студийной MP3-озвучки для Orange English")
    parser.add_argument(
        "--voice",
        default="en-US-AndrewNeural",
        help="Голос Edge-TTS (например: en-US-AndrewNeural, en-US-AvaNeural, en-GB-RyanNeural, en-GB-SoniaNeural)"
    )
    parser.add_argument("--json", type=Path, default=None, help="Путь к JSON-файлу уроков (по умолчанию — встроенные уроки)")
    parser.add_argument("--overwrite", action="store_true", help="Перезаписать уже существующие MP3")
    args = parser.parse_args()

    items = extract_from_json(args.json) if args.json else extract_from_lessons_js()
    if not items:
        print("Не найдено упражнений для озвучки.", file=sys.stderr)
        sys.exit(1)

    print(f"Найдено фраз: {len(items)}. Голос: {args.voice}")
    asyncio.run(generate_all(items, args.voice, args.overwrite))


if __name__ == "__main__":
    main()
