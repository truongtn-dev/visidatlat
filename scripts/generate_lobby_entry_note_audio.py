"""
Generate narration for immersive hotspot `lobby-entry` (lobby-entry_note.mp3).

Vietnamese: một giọng vi-VN-HoaiMyNeural; kịch bản chuẩn trong UI → sea_g2p Normalizer (>=0.7.3)
→ gỡ thẻ <en>…</en>; cụm «v i s i» từ sea_g2p bị Edge đọc kiểu vê-i ét-i — thay bằng «Vi Si» (hai âm tiết).

  pip install -r scripts/requirements-audio.txt
  python scripts/generate_lobby_entry_note_audio.py

https://github.com/pnnbao97/sea-g2p
"""

from __future__ import annotations

import asyncio
import re
from pathlib import Path

OUT_DIR = Path("public/audio_new")
SPOT_KEY = "lobby-entry_note"

VOICES = {
    "vi": "vi-VN-HoaiMyNeural",
    "en": "en-US-JennyNeural",
    "km": "km-KH-SreymomNeural",
}

# Kịch bản chuẩn (khớp ExperienceImmersiveOutdoor note.vi)
VI_SCRIPT = (
    "Lối vào sảnh chính của bệnh viện, nơi quý khách bắt đầu hành trình trải nghiệm "
    "dịch vụ chăm sóc mắt chuyên nghiệp và tận tâm tại VISI."
)

TEXTS = {
    "en": (
        "This is the main entrance to the hospital lobby. "
        "Here, your journey begins toward professional and dedicated eye care at VISI."
    ),
    "km": (
        "ច្រកចូលសាលធំនៃមន្ទីរពេទ្យ ជាកន្លែងដែលលោកអ្នកចាប់ផ្តើមបទពិសោធន៍សេវាថែទាំភ្នែកប្រកបដោយវិជ្ជាជីវៈ "
        "និងការយកចិត្តទុកដាក់នៅ VISI។"
    ),
}


def normalize_vi_with_sea_g2p(text: str) -> str:
    try:
        from sea_g2p import Normalizer

        normalizer = Normalizer(lang="vi")
        normalized = normalizer.normalize(text)
        if isinstance(normalized, list):
            normalized = normalized[0]
        return str(normalized)
    except Exception:
        return text


def strip_en_tags_for_edge_tts(s: str) -> str:
    """sea_g2p bọc cụm tiếng Anh trong <en>…</en>; Edge TTS tiếng Việt có thể đọc luôn cả thẻ."""

    def repl(m: re.Match[str]) -> str:
        return m.group(1).strip()

    return re.sub(r"<en>(.*?)</en>", repl, s, flags=re.DOTALL | re.IGNORECASE)


def fix_visi_two_syllables(s: str) -> str:
    """Sau khi gỡ <en>, sea_g2p thường để «v i s i»; Edge TTS đọc từng chữ cái sai. Cần «Vi Si»."""
    return re.sub(r"\bv\s+i\s+s\s+i\b", "Vi Si", s, flags=re.IGNORECASE)


def vi_text_for_tts() -> str:
    raw = normalize_vi_with_sea_g2p(VI_SCRIPT)
    s = strip_en_tags_for_edge_tts(raw).strip()
    s = fix_visi_two_syllables(s)
    if s:
        s = s[0].upper() + s[1:]
    return s


async def synth_voice(voice_name: str, text: str, out_path: Path, rate: str = "-2%") -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice_name, rate=rate)
    await communicate.save(str(out_path))
    print(f"[OK] {out_path}")


async def main() -> None:
    for lang in ("vi", "en", "km"):
        (OUT_DIR / lang).mkdir(parents=True, exist_ok=True)

    vi_for_tts = vi_text_for_tts()
    print(f"[vi TTS input] {vi_for_tts!r}")

    await asyncio.gather(
        synth_voice(VOICES["vi"], vi_for_tts, OUT_DIR / "vi" / f"{SPOT_KEY}.mp3"),
        synth_voice(VOICES["en"], TEXTS["en"], OUT_DIR / "en" / f"{SPOT_KEY}.mp3"),
        synth_voice(VOICES["km"], TEXTS["km"], OUT_DIR / "km" / f"{SPOT_KEY}.mp3"),
    )


if __name__ == "__main__":
    asyncio.run(main())
