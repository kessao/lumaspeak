#!/usr/bin/env python3
"""
Orange English — YouTube Playlist Lesson & Audio Importer
=========================================================
Извлекает субтитры и (опционально) реальную озвучку из «Оранжевого плейлиста»
(https://www.youtube.com/playlist?list=PLD6SPjEPomaustGSgYNsn3V62BTQeH85X)
и формирует JSON-файлы, готовые к загрузке в веб-приложение (Профиль -> Загрузить JSON).

Требования:
    pip3 install yt-dlp
    brew install ffmpeg   # нужен только для флага --with-audio

Примеры запуска:
    # Только текст и упражнения (уроки 16–20):
    python3 scripts/import_playlist.py --start 16 --end 20 --out imported-lessons.json

    # С нарезкой реальной озвучки из видео в assets/audio/:
    python3 scripts/import_playlist.py --start 1 --end 3 --with-audio --out lessons-with-audio.json

    # Создать тестовый урок (без интернета):
    python3 scripts/import_playlist.py --sample --out sample-lesson.json
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

DEFAULT_PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLD6SPjEPomaustGSgYNsn3V62BTQeH85X"
PROJECT_ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = PROJECT_ROOT / "assets" / "audio"

CYRILLIC_RE = re.compile(r"[а-яА-ЯёЁ]")
LATIN_RE = re.compile(r"[a-zA-Z]")
CUE_TIME_RE = re.compile(
    r"^(?P<start>\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(?P<end>\d{2}:\d{2}:\d{2}\.\d{3})"
)
TAG_RE = re.compile(r"<[^>]+>")


def ts_to_seconds(ts: str) -> float:
    h, m, s = ts.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def parse_vtt_cues(vtt_path: Path) -> list[dict]:
    """Parse a .vtt file into deduplicated timed cues: [{start, end, text}]."""
    cues: list[dict] = []
    cur_start = None
    cur_end = None
    buf: list[str] = []

    def flush():
        nonlocal cur_start, cur_end, buf
        if cur_start is not None and buf:
            text = TAG_RE.sub("", " ".join(buf))
            text = re.sub(r"\s+", " ", text).strip()
            if text and (not cues or cues[-1]["text"] != text):
                cues.append({"start": cur_start, "end": cur_end, "text": text})
        cur_start = None
        cur_end = None
        buf = []

    for raw in vtt_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = raw.strip()
        if not line:
            flush()
            continue
        m = CUE_TIME_RE.match(line)
        if m:
            flush()
            cur_start = ts_to_seconds(m.group("start"))
            cur_end = ts_to_seconds(m.group("end"))
            continue
        if (
            line.startswith("WEBVTT")
            or line.startswith("Kind:")
            or line.startswith("Language:")
            or line.isdigit()
        ):
            continue
        if cur_start is not None:
            buf.append(line)

    flush()
    return cues


def extract_ru_en_pairs(cues: list[dict], max_pairs: int = 12) -> list[dict]:
    """
    Heuristically extracts timed (Russian prompt -> English answer) pairs from
    Orange Playlist subtitles where a Russian phrase is followed by English.
    """
    pairs: list[dict] = []
    seen_en: set[str] = set()

    for i in range(len(cues) - 1):
        curr = cues[i]["text"]
        nxt = cues[i + 1]["text"]
        curr_ru = bool(CYRILLIC_RE.search(curr)) and not bool(LATIN_RE.search(curr))
        nxt_en = bool(LATIN_RE.search(nxt)) and not bool(CYRILLIC_RE.search(nxt))

        if curr_ru and nxt_en:
            en_clean = nxt.strip(" .!?,;:-")
            ru_clean = curr.strip()
            word_count = len(en_clean.split())
            if 2 <= word_count <= 14 and en_clean.lower() not in seen_en:
                seen_en.add(en_clean.lower())
                pairs.append({
                    "ru": ru_clean,
                    "en": en_clean,
                    "start": cues[i + 1]["start"],
                    "end": cues[i + 1]["end"],
                })
                if len(pairs) >= max_pairs:
                    break
    return pairs


def slice_audio_clip(source_audio: Path, start_sec: float, end_sec: float, out_mp3: Path) -> bool:
    """Slice [start_sec, end_sec] from source audio into a clean mono MP3 clip."""
    pad_before = 0.08
    pad_after = 0.20
    clip_start = max(0.0, start_sec - pad_before)
    duration = max(0.5, (end_sec - start_sec) + pad_before + pad_after)

    cmd = [
        "ffmpeg",
        "-y",
        "-hide_banner",
        "-loglevel", "error",
        "-ss", f"{clip_start:.3f}",
        "-i", str(source_audio),
        "-t", f"{duration:.3f}",
        "-ac", "1",
        "-b:a", "96k",
        str(out_mp3),
    ]
    res = subprocess.run(cmd, check=False)
    return res.returncode == 0 and out_mp3.exists() and out_mp3.stat().st_size > 512


def generate_sample_lesson() -> list[dict]:
    return [
        {
            "id": "custom-past-simple-1",
            "number": 16,
            "unit": "custom",
            "title": "Past Simple: Первые шаги (Импорт)",
            "subtitle": "Прошедшее время: правильные глаголы + -ed",
            "icon": "⏳",
            "isBoss": False,
            "xpReward": 55,
            "playlistHint": "Импортированный урок (Past Simple)",
            "theory": {
                "summary": "Чтобы сказать о завершённом действии в прошлом, к правильным глаголам добавляется окончание -ed.",
                "formula": "Subject + V-ed   |   - didn't + V1   |   ? Did + S + V1?",
                "rules": [
                    "work → worked, live → lived, want → wanted.",
                    "В отрицаниях и вопросах используем did / didn't, и окончание -ed убирается!"
                ],
                "examples": [
                    {"en": "I worked yesterday.", "ru": "Я работал вчера."},
                    {"en": "Did you watch this video?", "ru": "Ты смотрел это видео?"}
                ]
            },
            "exercises": [
                {"id": "imp-1", "type": "tiles", "ru": "Я работал вчера.", "en": "I worked yesterday", "distractors": ["work", "did", "was"]},
                {"id": "imp-2", "type": "typing", "ru": "Она жила в этом городе.", "en": "She lived in this city"},
                {"id": "imp-3", "type": "tiles", "ru": "Мы не понимали это правило.", "en": "We didn't understand this rule", "distractors": ["don't", "understood", "weren't"]},
                {"id": "imp-4", "type": "typing", "ru": "Ты смотрел этот фильм вчера?", "en": "Did you watch this movie yesterday?", "alt": ["Did you watch this film yesterday?"]}
            ]
        }
    ]


def import_from_youtube(playlist_url: str, start: int, end: int, with_audio: bool) -> list[dict]:
    if not shutil.which("yt-dlp"):
        print("Ошибка: не найден yt-dlp. Установи его командой:\n  pip3 install yt-dlp", file=sys.stderr)
        sys.exit(1)
    if with_audio and not shutil.which("ffmpeg"):
        print("Ошибка: для --with-audio нужен ffmpeg. Установи его:\n  brew install ffmpeg", file=sys.stderr)
        sys.exit(1)

    if with_audio:
        AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    lessons: list[dict] = []
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        cmd = [
            "yt-dlp",
            "--write-auto-sub",
            "--write-sub",
            "--sub-lang", "ru,en",
            "--sub-format", "vtt",
            "--write-info-json",
            "--playlist-start", str(start),
            "--playlist-end", str(end),
            "-o", str(tmp / "%(playlist_index)04d_%(id)s.%(ext)s"),
        ]
        if with_audio:
            cmd.extend(["-x", "--audio-format", "mp3", "--audio-quality", "5"])
        else:
            cmd.append("--skip-download")
        cmd.append(playlist_url)

        mode_label = "метаданные, субтитры и аудиодорожку" if with_audio else "метаданные и субтитры"
        print(f"Загружаю {mode_label} уроков {start}..{end}...")
        subprocess.run(cmd, check=False)

        info_files = sorted(tmp.glob("*.info.json"))
        for idx, info_file in enumerate(info_files, start=start):
            meta = json.loads(info_file.read_text(encoding="utf-8", errors="ignore"))
            vid_id = meta.get("id", f"vid-{idx}")
            title = meta.get("title", f"Урок {idx}")
            stem_prefix = info_file.name.replace(".info.json", "")

            vtt_files = sorted(tmp.glob(f"{stem_prefix}*.vtt"))
            all_cues: list[dict] = []
            for vf in vtt_files:
                all_cues.extend(parse_vtt_cues(vf))

            source_audio = tmp / f"{stem_prefix}.mp3"
            pairs = extract_ru_en_pairs(all_cues, max_pairs=10)
            exercises = []
            clips_cut = 0

            for p_idx, pair in enumerate(pairs, start=1):
                ex_id = f"yt-{vid_id}-{p_idx}"
                ex_type = "tiles" if p_idx % 2 == 1 else "typing"
                ex_obj = {
                    "id": ex_id,
                    "type": ex_type,
                    "ru": pair["ru"],
                    "en": pair["en"],
                    "distractors": ["do", "does", "is"] if ex_type == "tiles" else []
                }

                if with_audio and source_audio.exists():
                    out_clip = AUDIO_DIR / f"{ex_id}.mp3"
                    if slice_audio_clip(source_audio, pair["start"], pair["end"], out_clip):
                        ex_obj["audioUrl"] = f"./assets/audio/{ex_id}.mp3"
                        clips_cut += 1

                exercises.append(ex_obj)

            if not exercises:
                print(f"  [!] Урок {idx} ({title}): не удалось автоматически выделить пары фраз, пропускаю.")
                continue

            lessons.append({
                "id": f"yt-{vid_id}",
                "number": idx,
                "unit": "custom",
                "title": title[:60],
                "subtitle": f"Из YouTube ({len(exercises)} фраз{f', {clips_cut} аудио' if clips_cut else ''})",
                "icon": "🎬",
                "isBoss": "контрольная" in title.lower(),
                "xpReward": 50,
                "playlistHint": f"https://www.youtube.com/watch?v={vid_id}",
                "theory": {
                    "summary": f"Импортированный тренажёр по видео: «{title}».",
                    "formula": "Практика перевода фраз из видео до автоматизма",
                    "rules": [
                        "Сначала посмотри оригинальное видео на YouTube, затем пройди этот тренажёр.",
                        "Ты можешь отредактировать фразы в JSON-файле перед загрузкой."
                    ],
                    "examples": [{"en": p["en"], "ru": p["ru"]} for p in pairs[:3]]
                },
                "exercises": exercises
            })
            print(f"  [OK] Урок {idx}: {title} — {len(exercises)} упр., {clips_cut} аудиоклипов")

    return lessons


def main():
    parser = argparse.ArgumentParser(description="Импорт уроков и аудио из Оранжевого плейлиста в Orange English")
    parser.add_argument("--playlist", default=DEFAULT_PLAYLIST_URL, help="URL плейлиста YouTube")
    parser.add_argument("--start", type=int, default=16, help="Начальный номер видео в плейлисте")
    parser.add_argument("--end", type=int, default=20, help="Конечный номер видео в плейлисте")
    parser.add_argument("--with-audio", action="store_true", help="Скачать аудио и нарезать MP3-клипы фраз в assets/audio/")
    parser.add_argument("--out", default="imported-lessons.json", help="Путь к выходному JSON-файлу")
    parser.add_argument("--sample", action="store_true", help="Сгенерировать тестовый JSON-урок без YouTube")
    args = parser.parse_args()

    if args.sample:
        data = generate_sample_lesson()
    else:
        data = import_from_youtube(args.playlist, args.start, args.end, args.with_audio)

    out_path = Path(args.out)
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nГотово! Сохранено уроков: {len(data)} -> {out_path.resolve()}")
    if args.with_audio:
        print(f"Аудиоклипы сохранены в: {AUDIO_DIR}")
    print("Загрузи JSON-файл в приложении: вкладка «Профиль» -> «Импорт уроков (JSON)».")


if __name__ == "__main__":
    main()
