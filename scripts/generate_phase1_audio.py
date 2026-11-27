"""
Generate A-Eye phase1 / test MP3s under public/audio_new/{vi,en,km}/.

  pip install -r scripts/requirements-audio.txt
  python scripts/generate_phase1_audio.py

Vietnamese lines are passed through sea-g2p (>=0.7.3) Normalizer before Edge TTS.
See https://github.com/pnnbao97/sea-g2p
"""

import asyncio
from pathlib import Path

OUT_DIR = Path("public/audio_new")

VOICES = {
    "vi": "vi-VN-HoaiMyNeural",      # female, southern-leaning accent
    "en": "en-US-JennyNeural",
    "km": "km-KH-SreymomNeural",
}

TEXTS = {
    "phase1_align_face": {
        "vi": "Vui lòng đưa khuôn mặt vào trong khung mục tiêu.",
        "en": "Please center your face inside the target frame.",
        "km": "សូមដាក់មុខឱ្យចូលក្នុងស៊ុមគោលដៅ។",
    },
    "phase1_move_closer": {
        # Chỉ bước hiệu chuẩn camera / mống mắt — sau đó user lùi ra cự ly đo thị lực xa (protocol); tránh nhầm với “lùi 3m”.
        "vi": "Bước hiệu chuẩn camera: tiến gần màn hình khoảng năm mươi đến tám mươi xen ti mét. Đây chưa phải bước đo thị lực xa.",
        "en": "Calibration step only: move closer to the screen, about fifty to eighty centimeters. This is not the far distance vision test yet.",
        "km": "ជំហានកំណត់រង្វាស់កាមេរ៉ាប៉ុណ្ណោះ៖ ចូលមកកៀកអេក្រង់ ប្រហែលហាសិបដល់ប៉ែតសិបសង់ទីម៉ែត្រ។ នេះមិនទាន់ជាជំហានវាស់ភ្នែកឆ្ងាយទេ។",
    },
    "phase1_move_back": {
        "vi": "Vui lòng lùi ra xa thêm một chút.",
        "en": "Please move slightly farther back.",
        "km": "សូមថយចេញបន្តិច។",
    },
    "phase1_hold_still": {
        "vi": "Tốt rồi. Vui lòng giữ yên trong ba giây.",
        "en": "Great. Please hold still for three seconds.",
        "km": "ល្អណាស់។ សូមនៅស្ងៀមរយៈពេលបីវិនាទី។",
    },
    "test_cover_right_eye": {
        "vi": "Bắt đầu đo mắt trái. Vui lòng che mắt phải và đọc ký hiệu một lần.",
        "en": "Starting left eye test. Please cover your right eye and read the symbol once.",
        "km": "ចាប់ផ្តើមតេស្តភ្នែកឆ្វេង។ សូមបិទភ្នែកស្តាំ ហើយអាននិមិត្តសញ្ញាមួយដង។",
    },
    "test_eye_left_start": {
        "vi": "Đã sẵn sàng. Mắt trái bắt đầu.",
        "en": "Ready. Left eye test starts now.",
        "km": "រួចរាល់។ ចាប់ផ្តើមតេស្តភ្នែកឆ្វេងឥឡូវនេះ។",
    },
    "test_cover_left_eye": {
        "vi": "Chuyển sang mắt phải. Vui lòng che mắt trái và đọc ký hiệu một lần.",
        "en": "Switching to right eye. Please cover your left eye and read the symbol once.",
        "km": "ប្ដូរទៅតេស្តភ្នែកស្តាំ។ សូមបិទភ្នែកឆ្វេង ហើយអាននិមិត្តសញ្ញាមួយដង។",
    },
    "test_eye_right_start": {
        "vi": "Đã sẵn sàng. Mắt phải bắt đầu.",
        "en": "Ready. Right eye test starts now.",
        "km": "រួចរាល់។ ចាប់ផ្តើមតេស្តភ្នែកស្តាំឥឡូវនេះ។",
    },
    "move_back": {
        "vi": "Vui lòng lùi lại, mục tiêu khoảng cách khoảng ba mét.",
        "en": "Please move farther back. The target distance is around three meters.",
        "km": "សូមថយចេញបន្ថែម។ គោលដៅចម្ងាយប្រហែលបីម៉ែត្រ។",
    },
    "move_closer": {
        "vi": "Vui lòng tiến lại gần hơn, mục tiêu khoảng cách khoảng ba mét.",
        "en": "Please move closer. The target distance is around three meters.",
        "km": "សូមចូលមកកៀកបន្ថែម។ គោលដៅចម្ងាយប្រហែលបីម៉ែត្រ។",
    },
    "phase2_move_back": {
        "vi": "Tiếp theo, hãy lùi ra vùng đo chuẩn từ hai phẩy năm đến ba phẩy năm mét.",
        "en": "Next, move back to the standard test zone between two point five and three point five meters.",
        "km": "បន្ទាប់ សូមថយទៅតំបន់វាស់ស្តង់ដារ ចន្លោះពីពីរចុចប្រាំដល់បីចុចប្រាំម៉ែត្រ។",
    },
    "test_astigmatism_start": {
        "vi": "Bước tiếp theo: kiểm tra loạn thị đơn giản ngay trên màn hình.",
        "en": "Next: a simple astigmatism check on your screen.",
        "km": "ជំហានបន្ទាប់៖ ការពិនិត្យភាពវិលមុខសាមញ្ញនៅលើអេក្រង់របស់អ្នក។",
    },
    "test_astigmatism_instruct": {
        "vi": (
            "Trên màn hình sẽ có một hình tròn, các đường kẻ xuất phát từ chấm ở giữa ra xung quanh, giống kim trên mặt đồng hồ. "
            "Một đường có thể trông đậm hơn các đường khác. "
            "Hãy bịt một mắt, nhìn thẳng vào chấm đen ở tâm. "
            "Tự hỏi: tất cả các vạch có cùng độ nét, hay có chỗ rõ hơn và chỗ mờ hơn? "
            "Khi đã nhìn kỹ, nghiêng đầu sang trái nếu mọi đường đều nét đều nhau; "
            "nghiêng sang phải nếu thấy có vạch nhòe hoặc độ nét không đều."
        ),
        "en": (
            "You will see a circle with straight lines radiating from a dot in the center, like clock hands. "
            "One line may look darker than the others. "
            "Cover one eye and look straight at the black dot in the middle. "
            "Ask yourself: do all the lines look equally sharp, or are some clearer and some blurrier? "
            "When you have decided, tilt your head to the left if every line looks equally sharp; "
            "tilt to the right if some lines look blurred or uneven."
        ),
        "km": (
            "លើអេក្រង់មានរង្វង់ និងបន្ទាត់ពីចំណុចកណ្តាលចេញទៅជុំវិញ ដូចសញ្ញាកន្លែងនាឡិកា។ "
            "បន្ទាត់មួយអាចឃើញច្បាស់ជាង។ "
            "សូមបិទភ្នែកមួយ ហើយមើលទៅចំណុចខ្មៅកណ្តាល។ "
            "សួរខ្លួនឯង៖ តើបន្ទាត់ទាំងអស់ច្បាស់ស្មើគ្នា ឬមានច្បាស់និងមិនច្បាស់ខុសគ្នា? "
            "បន្ទាប់មក ផ្អៀងក្បាលទៅឆ្វេងបើគ្រប់បន្ទាត់ច្បាស់ស្មើគ្នា ឬផ្អៀងទៅស្តាំបើមានបន្ទាត់មើលមិនច្បាស់។"
        ),
    },
}


def ensure_dirs() -> None:
    for lang in ["vi", "en", "km"]:
        (OUT_DIR / lang).mkdir(parents=True, exist_ok=True)


async def synth_voice(voice_name: str, text: str, out_path: Path) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice_name, rate="-2%")
    await communicate.save(str(out_path))
    print(f"[OK] {out_path}")


def normalize_vi_with_sea_g2p(text: str) -> str:
    try:
        from sea_g2p import Normalizer

        normalizer = Normalizer(lang="vi")
        normalized = normalizer.normalize(text)
        if isinstance(normalized, list):
            return str(normalized[0])
        return str(normalized)
    except Exception:
        return text


async def main() -> None:
    ensure_dirs()
    tasks = []
    for key, langs in TEXTS.items():
        tasks.append(
            synth_voice(
                voice_name=VOICES["vi"],
                text=normalize_vi_with_sea_g2p(langs["vi"]),
                out_path=OUT_DIR / "vi" / f"{key}.mp3",
            )
        )
        tasks.append(
            synth_voice(
                voice_name=VOICES["en"],
                text=langs["en"],
                out_path=OUT_DIR / "en" / f"{key}.mp3",
            )
        )
        tasks.append(
            synth_voice(
                voice_name=VOICES["km"],
                text=langs["km"],
                out_path=OUT_DIR / "km" / f"{key}.mp3",
            )
        )
    await asyncio.gather(*tasks)


if __name__ == "__main__":
    asyncio.run(main())
