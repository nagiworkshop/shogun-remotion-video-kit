import asyncio
import json
import math
import os
import shutil
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
VIDEO_ID = ROOT.name
DATA = ROOT / "src" / "content-data.json"
TMP = ROOT / "tmp" / "audio-segments"
PUBLIC_AUDIO = ROOT / "public" / "audio"
OUT = ROOT / "out" / "youtube-publish" / VIDEO_ID
TIMING = ROOT / "src" / "timing-data.json"
FFMPEG = os.environ.get("FFMPEG", shutil.which("ffmpeg") or "ffmpeg")
FFPROBE = os.environ.get("FFPROBE", shutil.which("ffprobe") or "ffprobe")
VOICE = "ja-JP-KeitaNeural"


def run(cmd):
    return subprocess.run(cmd, check=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)


async def synthesize(text: str, output: Path):
    communicate = edge_tts.Communicate(text, VOICE, rate="-4%", pitch="-2Hz")
    await communicate.save(str(output))


def duration(path: Path) -> float:
    result = run([
        FFPROBE,
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ])
    return float(result.stdout.strip())


def srt_time(seconds: float) -> str:
    ms = max(0, int(round(seconds * 1000)))
    hours = ms // 3_600_000
    ms %= 3_600_000
    minutes = ms // 60_000
    ms %= 60_000
    secs = ms // 1000
    millis = ms % 1000
    return f"{hours:02}:{minutes:02}:{secs:02},{millis:03}"


def proportional_ranges(start: float, end: float, lines: list[str]):
    total = max(0.001, end - start)
    weights = [max(8, len(line.replace(" ", ""))) for line in lines]
    total_weight = sum(weights)
    cursor = start
    ranges = []
    for idx, line in enumerate(lines):
        if idx == len(lines) - 1:
            next_cursor = end
        else:
            part = total * weights[idx] / total_weight
            next_cursor = cursor + part
        ranges.append((cursor, next_cursor, line))
        cursor = next_cursor
    return ranges


async def main():
    TMP.mkdir(parents=True, exist_ok=True)
    PUBLIC_AUDIO.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    data = json.loads(DATA.read_text(encoding="utf-8"))
    scenes = data["scenes"]

    segment_files = []
    for index, scene in enumerate(scenes):
        segment = TMP / f"{index + 1:02d}-{scene['id']}.mp3"
        if not segment.exists() or segment.stat().st_size == 0:
            print(f"synthesizing {scene['id']}")
            await synthesize(scene["narration"], segment)
        segment_files.append(segment)

    concat_file = TMP / "concat.txt"
    concat_file.write_text(
        "\n".join(f"file '{segment.as_posix()}'" for segment in segment_files) + "\n",
        encoding="utf-8",
    )

    narration = PUBLIC_AUDIO / f"{VIDEO_ID}-narration-ja.mp3"
    run([
        FFMPEG,
        "-hide_banner",
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        str(concat_file),
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        str(narration),
    ])

    scene_timings = []
    subtitle_entries = []
    cursor = 0.0
    subtitle_index = 1
    for index, scene in enumerate(scenes):
        dur = duration(segment_files[index])
        start = cursor
        end = cursor + dur
        scene_timings.append({
            "id": scene["id"],
            "start": start,
            "end": end,
            "duration": dur,
            "startFrame": int(math.floor(start * 30)),
            "durationFrames": max(1, int(math.ceil(dur * 30))),
        })
        for sub_start, sub_end, line in proportional_ranges(start, end, scene["subtitles"]):
            subtitle_entries.append((subtitle_index, sub_start, sub_end, line))
            subtitle_index += 1
        cursor = end

    total_duration = duration(narration)
    TIMING.write_text(
        json.dumps({
            "fps": 30,
            "audio": f"audio/{VIDEO_ID}-narration-ja.mp3",
            "duration": total_duration,
            "durationFrames": int(math.ceil(total_duration * 30)) + 30,
            "scenes": scene_timings,
            "subtitles": [
                {
                    "index": idx,
                    "start": start,
                    "end": end,
                    "text": line,
                    "startFrame": int(math.floor(start * 30)),
                    "endFrame": int(math.ceil(end * 30)),
                }
                for idx, start, end, line in subtitle_entries
            ],
        }, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    srt_lines = []
    for idx, start, end, line in subtitle_entries:
        srt_lines.extend([
            str(idx),
            f"{srt_time(start)} --> {srt_time(end)}",
            line,
            "",
        ])
    (OUT / f"{VIDEO_ID}-subtitle-ja.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    print(f"audio duration: {total_duration:.2f}s")


if __name__ == "__main__":
    asyncio.run(main())
