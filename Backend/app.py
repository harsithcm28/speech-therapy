from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import joblib

from modules.features import extract_features
from modules.speech_to_text import recognize_speech
from modules.tts import generate_reference_audio
from modules.scoring import calculate_all_scores
from db import init_db, save_session, get_recent_sessions, get_stats

from pydub import AudioSegment
from exercises import exercises

app = Flask(__name__)
CORS(app)

# ── ML model (optional) ───────────────────────────────────────────────────────
model = None
if os.path.exists("model.pkl"):
    model = joblib.load("model.pkl")
    print("ML model loaded.")
else:
    print("Warning: model.pkl not found — using distance-based scoring.")

# ── Init DB on startup ────────────────────────────────────────────────────────
init_db()

if not os.path.exists("audio"):
    os.makedirs("audio")


# ── Feedback translations ─────────────────────────────────────────────────────
FEEDBACK_TRANSLATIONS = {
    "en": {
        "excellent":    "Excellent! Great pronunciation.",
        "good":         "Good job! A little more practice will make it perfect.",
        "keep_going":   "Keep going — you are making progress.",
        "try_again":    "Let's try again. Listen to the sample once more before speaking.",
        "clarity_low":  "Focus on clearer articulation — enunciate each sound distinctly.",
        "clarity_mid":  "Good effort! Try to sharpen your consonants a little more.",
        "speed_low":    "You spoke too fast or too slow — try to match the sample pace.",
        "speed_mid":    "Pace was slightly off. Listen to the sample again and mirror the rhythm.",
        "accuracy_low": "Several words were unclear. Listen carefully and repeat each word slowly.",
        "accuracy_mid": "Most words were correct — keep practising to nail all of them.",
    },
    "ta": {
        "excellent":    "சிறப்பு! உங்கள் உச்சரிப்பு மிகவும் நன்றாக உள்ளது.",
        "good":         "நல்ல முயற்சி! இன்னும் கொஞ்சம் பயிற்சி செய்யுங்கள்.",
        "keep_going":   "தொடர்ந்து முயற்சி செய்யுங்கள் — முன்னேற்றம் தெரிகிறது.",
        "try_again":    "மீண்டும் முயற்சிக்கலாம். மாதிரியை கேட்டு பேசுங்கள்.",
        "clarity_low":  "தெளிவாக உச்சரிக்க முயற்சியுங்கள்.",
        "clarity_mid":  "நல்ல முயற்சி! உயிரெழுத்துக்களை சரியாக உச்சரிக்கவும்.",
        "speed_low":    "மிக வேகமாக அல்லது மெதுவாக பேசினீர்கள் — மாதிரியின் வேகத்தை பின்பற்றுங்கள்.",
        "speed_mid":    "வேகம் சற்று தவறாக உள்ளது. மீண்டும் கேட்டு பயிற்சி செய்யுங்கள்.",
        "accuracy_low": "சில வார்த்தைகள் தெளிவாக இல்லை. மெதுவாக ஒவ்வொரு வார்த்தையாக சொல்லுங்கள்.",
        "accuracy_mid": "பெரும்பாலான வார்த்தைகள் சரியாக உள்ளன — தொடர்ந்து பயிற்சி செய்யுங்கள்.",
    },
    "hi": {
        "excellent":    "शाबाश! आपका उच्चारण बहुत अच्छा है।",
        "good":         "अच्छा प्रयास! थोड़ा और अभ्यास करें।",
        "keep_going":   "प्रयास जारी रखें — आप आगे बढ़ रहे हैं।",
        "try_again":    "फिर से कोशिश करें। पहले नमूना सुनें फिर बोलें।",
        "clarity_low":  "स्पष्ट रूप से बोलने का प्रयास करें।",
        "clarity_mid":  "अच्छा प्रयास! व्यंजनों को थोड़ा और स्पष्ट करें।",
        "speed_low":    "आप बहुत तेज़ या धीरे बोले — नमूने की गति से मिलाएं।",
        "speed_mid":    "गति थोड़ी गलत है। नमूना फिर से सुनें।",
        "accuracy_low": "कुछ शब्द स्पष्ट नहीं थे। धीरे-धीरे हर शब्द दोहराएं।",
        "accuracy_mid": "अधिकतर शब्द सही थे — अभ्यास जारी रखें।",
    },
    "te": {
        "excellent":    "అద్భుతం! మీ ఉచ్చారణ చాలా బాగుంది.",
        "good":         "మంచి ప్రయత్నం! మరికొంచెం సాధన చేయండి.",
        "keep_going":   "కొనసాగించండి — మీరు పురోగతి సాధిస్తున్నారు.",
        "try_again":    "మళ్ళీ ప్రయత్నించండి. నమూనా విని మాట్లాడండి.",
        "clarity_low":  "స్పష్టంగా ఉచ్చరించడానికి ప్రయత్నించండి.",
        "clarity_mid":  "మంచి ప్రయత్నం! హల్లులను మరింత స్పష్టంగా చెప్పండి.",
        "speed_low":    "మీరు చాలా వేగంగా లేదా నెమ్మదిగా మాట్లాడారు — నమూనా వేగాన్ని అనుసరించండి.",
        "speed_mid":    "వేగం కొంచెం తప్పుగా ఉంది. మళ్ళీ విని సాధన చేయండి.",
        "accuracy_low": "కొన్ని పదాలు స్పష్టంగా లేవు. నెమ్మదిగా ఒక్కో పదం చెప్పండి.",
        "accuracy_mid": "చాలా పదాలు సరిగ్గా ఉన్నాయి — సాధన కొనసాగించండి.",
    },
}


def get_translated_feedback(scores, lang):
    """Generate structured feedback in the requested language."""
    t    = FEEDBACK_TRANSLATIONS.get(lang, FEEDBACK_TRANSLATIONS["en"])
    tips = []

    if scores["clarity"] < 60:
        tips.append(t["clarity_low"])
    elif scores["clarity"] < 75:
        tips.append(t["clarity_mid"])

    if scores["speed"] < 50:
        tips.append(t["speed_low"])
    elif scores["speed"] < 70:
        tips.append(t["speed_mid"])

    if scores["accuracy"] < 50:
        tips.append(t["accuracy_low"])
    elif scores["accuracy"] < 75:
        tips.append(t["accuracy_mid"])

    final      = scores["score"]
    pass_score = final >= 70

    if final >= 85:
        overall = t["excellent"]
    elif final >= 70:
        overall = t["good"]
    elif final >= 50:
        overall = t["keep_going"]
    else:
        overall = t["try_again"]

    return {
        "tips":         tips,
        "overall_msg":  overall,
        "should_retry": not pass_score,
        "pass_score":   pass_score,
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/")
def home():
    return "TheraVoice backend connected!"


@app.route("/exercises", methods=["GET"])
def get_exercises():
    return jsonify(exercises)


@app.route("/generate-audio", methods=["POST"])
def generate_audio():
    data      = request.get_json()
    text      = data.get("text")
    lang_code = data.get("lang", "en")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    output_path = "audio/output.wav"
    generate_reference_audio(text, output_path, lang_code)
    return send_file(output_path, mimetype="audio/wav")


@app.route("/analyze", methods=["POST"])
def analyze():
    audio_file = request.files.get("audio")
    sentence   = request.form.get("sentence")
    level      = request.form.get("level",  "beginner")
    lang_code  = request.form.get("lang",   "en")        # ← FIXED

    if not audio_file or not sentence:
        return jsonify({"error": "Audio and sentence are required"}), 400

    print(f"Sentence: {sentence} | Lang: {lang_code} | Level: {level}")

    temp_path       = "audio/temp.webm"
    user_audio_path = "audio/user.wav"
    ref_audio_path  = "audio/reference.wav"

    # Save & convert user audio
    audio_file.save(temp_path)
    AudioSegment.from_file(temp_path, format="webm").export(user_audio_path, format="wav")
    print("User audio saved")

    # Generate reference audio in correct language
    print("Generating reference audio...")
    generate_reference_audio(sentence, ref_audio_path, lang_code)  # ← FIXED
    if not os.path.exists(ref_audio_path):
        return jsonify({"error": "Reference audio not created"}), 500

    # Speech recognition
    print("Running speech recognition...")
    recognized_text = recognize_speech(user_audio_path)
    print("Recognized:", recognized_text)

    # Scoring
    scores   = calculate_all_scores(user_audio_path, ref_audio_path,
                                    recognized_text, sentence)
    feedback = get_translated_feedback(scores, lang_code)             # ← FIXED

    print("Scores:", scores)
    print("Feedback:", feedback)

    # Save to DB
    save_session(
        exercise   = sentence,
        level      = level,
        score      = float(scores["score"]),
        clarity    = float(scores["clarity"]),
        speed      = float(scores["speed"]),
        accuracy   = float(scores["accuracy"]),
        recognized = recognized_text,
        passed     = bool(feedback["pass_score"]),
    )

    return jsonify({
        "score":           float(scores["score"]),
        "clarity":         float(scores["clarity"]),
        "speed":           float(scores["speed"]),
        "accuracy":        float(scores["accuracy"]),
        "recognized_text": recognized_text,
        "target_text":     sentence,
        "feedback":        feedback["overall_msg"],
        "tips":            feedback["tips"],
        "should_retry":    bool(feedback["should_retry"]),
        "pass_score":      bool(feedback["pass_score"]),
    })


@app.route("/history", methods=["GET"])
def history():
    return jsonify(get_recent_sessions(limit=20))


@app.route("/stats", methods=["GET"])
def stats():
    return jsonify(get_stats())


if __name__ == "__main__":
    app.run(debug=True)