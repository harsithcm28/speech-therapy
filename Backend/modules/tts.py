import asyncio
import threading
import os
import edge_tts
from pydub import AudioSegment

# ── Verified edge-tts voice names ─────────────────────────────────────────────
# These are confirmed working voice IDs for edge-tts
VOICE_MAP = {
    "en": "en-US-JennyNeural",
    "ta": "ta-IN-ValluvarNeural",
    "hi": "hi-IN-SwaraNeural",
    "te": "te-IN-ShrutiNeural",
}


async def _generate_async(text: str, mp3_path: str, lang_code: str):
    voice = VOICE_MAP.get(lang_code, "en-US-JennyNeural")
    print(f"Using voice: {voice} for lang: {lang_code}")
    communicate = edge_tts.Communicate(text, voice=voice, rate="-10%")
    await communicate.save(mp3_path)


def _run_in_thread(text: str, mp3_path: str, lang_code: str):
    """
    Runs the async TTS in a brand-new event loop inside a fresh thread.
    This avoids the Flask threading / event loop conflict completely.
    """
    result = {"error": None}

    def thread_target():
        try:
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            loop.run_until_complete(_generate_async(text, mp3_path, lang_code))
            loop.close()
        except Exception as e:
            result["error"] = e

    t = threading.Thread(target=thread_target)
    t.start()
    t.join(timeout=30)   # wait max 30 seconds

    if result["error"]:
        raise result["error"]


def generate_reference_audio(text: str, output_path: str, lang_code: str = "en"):
    """
    Public function called by app.py.
    Generates TTS audio and saves as WAV at output_path.
    """
    mp3_path = output_path.replace(".wav", "_temp.mp3")

    # Generate mp3 via edge-tts
    _run_in_thread(text, mp3_path, lang_code)

    if not os.path.exists(mp3_path):
        raise FileNotFoundError(f"TTS failed — mp3 not created for: {text}")

    # Convert mp3 → wav
    sound = AudioSegment.from_mp3(mp3_path)
    sound.export(output_path, format="wav")

    # Cleanup temp mp3
    try:
        os.remove(mp3_path)
    except Exception:
        pass

    if not os.path.exists(output_path):
        raise FileNotFoundError(f"WAV conversion failed — {output_path} not created.")

    print(f"TTS OK: {output_path} (lang={lang_code})")