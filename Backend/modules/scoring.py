import numpy as np
import librosa
from modules.features import extract_features
import difflib


# ─── helpers ────────────────────────────────────────────────────────────────

def align_features(user_feat, ref_feat):
    if len(user_feat.shape) == 1:
        user_feat = user_feat.reshape(-1, 1)
    if len(ref_feat.shape) == 1:
        ref_feat = ref_feat.reshape(-1, 1)
    min_len = min(user_feat.shape[1], ref_feat.shape[1])
    return user_feat[:, :min_len], ref_feat[:, :min_len]


# ─── 1. Clarity score (your existing MFCC logic, unchanged) ─────────────────

def calculate_clarity_score(user_audio, ref_audio):
    """MFCC-based pronunciation clarity (0–100)."""
    user_feat = extract_features(user_audio)
    ref_feat  = extract_features(ref_audio)
    user_feat, ref_feat = align_features(user_feat, ref_feat)

    distance = np.linalg.norm(user_feat - ref_feat)
    score = 100 / (1 + distance) * 100
    return round(max(0.0, min(100.0, score)), 2)


# ─── 2. Speed score (duration comparison) ───────────────────────────────────

def calculate_speed_score(user_audio, ref_audio):
    """
    Compares user speaking duration to reference duration.
    If the user is within ±30 % of reference speed → high score.
    Too fast or too slow → lower score.
    Returns score 0–100.
    """
    y_user, sr_user = librosa.load(user_audio, sr=None)
    y_ref,  sr_ref  = librosa.load(ref_audio,  sr=None)

    user_dur = librosa.get_duration(y=y_user, sr=sr_user)
    ref_dur  = librosa.get_duration(y=y_ref,  sr=sr_ref)

    if ref_dur == 0:
        return 50.0   # fallback

    ratio = user_dur / ref_dur   # 1.0 = perfect match

    # Penalty grows the further ratio deviates from 1.0
    deviation = abs(ratio - 1.0)  # 0 = identical speed
    score = max(0.0, 100.0 - (deviation * 120))
    return round(score, 2)


# ─── 3. Accuracy score (text similarity) ────────────────────────────────────

def calculate_accuracy_score(recognized_text, target_text):
    """
    Compares recognised speech to the target sentence using
    SequenceMatcher (like a word-level diff).
    Returns score 0–100.
    """
    if not recognized_text or recognized_text in ("Speech not recognized", "API unavailable"):
        return 0.0

    ratio = difflib.SequenceMatcher(
        None,
        recognized_text.lower().strip(),
        target_text.lower().strip()
    ).ratio()

    return round(ratio * 100, 2)


# ─── 4. Combined final score ─────────────────────────────────────────────────

def calculate_all_scores(user_audio, ref_audio, recognized_text, target_text):
    """
    Returns a dict with clarity, speed, accuracy, and a weighted final score.
    Weights: clarity 40 %, accuracy 40 %, speed 20 %
    """
    clarity  = calculate_clarity_score(user_audio, ref_audio)
    speed    = calculate_speed_score(user_audio, ref_audio)
    accuracy = calculate_accuracy_score(recognized_text, target_text)

    final = round(0.40 * clarity + 0.40 * accuracy + 0.20 * speed, 2)

    return {
        "clarity":  clarity,
        "speed":    speed,
        "accuracy": accuracy,
        "score":    final          # keep "score" key so frontend stays compatible
    }


# ─── 5. Structured feedback + retry decision ─────────────────────────────────

PASS_THRESHOLD = 70.0   # score must be >= this to move on

def generate_structured_feedback(scores):
    """
    Returns:
      feedback_lines  – list of specific tips (one per weak sub-score)
      overall_msg     – single summary string
      should_retry    – True if the user should attempt again
      pass_score      – True if they cleared the threshold
    """
    tips = []

    # Clarity tip
    if scores["clarity"] < 60:
        tips.append("Focus on clearer articulation — enunciate each sound distinctly.")
    elif scores["clarity"] < 75:
        tips.append("Good effort! Try to sharpen your consonants a little more.")

    # Speed tip
    if scores["speed"] < 50:
        tips.append("You spoke too fast or too slow — try to match the sample pace.")
    elif scores["speed"] < 70:
        tips.append("Pace was slightly off. Listen to the sample again and mirror the rhythm.")

    # Accuracy tip
    if scores["accuracy"] < 50:
        tips.append("Several words were unclear. Listen carefully and repeat each word slowly.")
    elif scores["accuracy"] < 75:
        tips.append("Most words were correct — keep practising to nail all of them.")

    final = scores["score"]
    pass_score   = final >= PASS_THRESHOLD
    should_retry = not pass_score

    if final >= 85:
        overall_msg = "Excellent! Great pronunciation."
    elif final >= 70:
        overall_msg = "Good job! A little more practice will make it perfect."
    elif final >= 50:
        overall_msg = "Keep going — you are making progress."
    else:
        overall_msg = "Let's try again. Listen to the sample once more before speaking."

    return {
        "tips":         tips,
        "overall_msg":  overall_msg,
        "should_retry": should_retry,
        "pass_score":   pass_score
    }


# ─── backward-compat wrapper (used nowhere new, safe to keep) ────────────────

def calculate_score(user_audio, ref_audio):
    """Original single-score function — kept so nothing else breaks."""
    return calculate_clarity_score(user_audio, ref_audio)