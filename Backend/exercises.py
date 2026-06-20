# ── TheraVoice Exercise Bank ───────────────────────────────────────────────
# Structure: exercises[lang][level][type] = [list of exercise strings]
# lang codes: en, ta, hi, te

exercises = {

    # ── ENGLISH ──────────────────────────────────────────────────────────────
    "en": {
        "beginner": {
            "sounds": [
                "Aah", "Eee", "Ooh", "Mmm", "Sss",
                "Pa pa pa", "Ba ba ba", "Ma ma ma", "La la la",
            ],
            "words": [
                "Apple", "Ball", "Cat", "Dog", "Egg",
                "Fish", "Gate", "Hand", "Ice", "Jam",
            ],
            "sentences": [
                "The cat sat on the mat.",
                "I can see the big red ball.",
                "She sells sea shells.",
                "The dog runs fast.",
            ],
        },
        "intermediate": {
            "sounds": [
                "Th - th - th", "Sh - sh - sh", "Ch - ch - ch",
                "Wh - wh - wh", "Gr - gr - gr",
            ],
            "words": [
                "Therapy", "Pronunciation", "Strength", "Together",
                "Beautiful", "Wonderful", "Challenge",
            ],
            "sentences": [
                "Peter Piper picked a peck of pickled peppers.",
                "How much wood would a woodchuck chuck.",
                "I enjoy going to the park every morning.",
                "Please speak clearly and slowly.",
            ],
        },
        "advanced": {
            "sounds": [
                "Str - str - str", "Spl - spl - spl", "Scr - scr - scr",
            ],
            "words": [
                "Articulation", "Communication", "Rehabilitation",
                "Comprehension", "Physiotherapy",
            ],
            "sentences": [
                "The speech therapist helps patients improve communication.",
                "Regular practice leads to significant improvement.",
                "She carefully articulated every single syllable.",
            ],
        },
    },

    # ── TAMIL ────────────────────────────────────────────────────────────────
    "ta": {
        "beginner": {
            "sounds": [
                "அ அ அ", "இ இ இ", "உ உ உ", "ம ம ம", "ப ப ப",
            ],
            "words": [
                "அம்மா", "அப்பா", "பால்", "நீர்", "வீடு",
                "மரம்", "பூ", "கை", "கால்", "வாய்",
            ],
            "sentences": [
                "அம்மா வீட்டில் இருக்கிறாள்.",
                "நான் பள்ளிக்கு போகிறேன்.",
                "பூனை பால் குடிக்கிறது.",
                "சூரியன் மிகவும் பிரகாசமாக உள்ளது.",
            ],
        },
        "intermediate": {
            "words": [
                "பேச்சு", "உச்சரிப்பு", "சிகிச்சை", "மருத்துவமனை", "புரிதல்",
            ],
            "sentences": [
                "தினமும் பயிற்சி செய்வது மிகவும் முக்கியம்.",
                "மெதுவாக மற்றும் தெளிவாக பேசுங்கள்.",
                "நான் என் குரலை மேம்படுத்த விரும்புகிறேன்.",
            ],
        },
        "advanced": {
            "sentences": [
                "பேச்சு சிகிச்சை நோயாளிகளுக்கு மிகவும் உதவியாக இருக்கிறது.",
                "தொடர்ந்து பயிற்சி செய்வதன் மூலம் உச்சரிப்பை மேம்படுத்தலாம்.",
            ],
        },
    },

    # ── HINDI ────────────────────────────────────────────────────────────────
    "hi": {
        "beginner": {
            "sounds": [
                "अ अ अ", "आ आ आ", "म म म", "प प प", "ब ब ब",
            ],
            "words": [
                "माँ", "पानी", "घर", "हाथ", "पैर",
                "आँख", "कान", "नाक", "मुँह", "दिल",
            ],
            "sentences": [
                "माँ घर पर है।",
                "मैं स्कूल जाता हूँ।",
                "पानी पियो।",
                "सूरज बहुत चमकीला है।",
            ],
        },
        "intermediate": {
            "words": [
                "बोलना", "उच्चारण", "चिकित्सा", "अस्पताल", "समझना",
            ],
            "sentences": [
                "रोज़ अभ्यास करना बहुत ज़रूरी है।",
                "धीरे और साफ बोलिए।",
                "मैं अपनी आवाज़ सुधारना चाहता हूँ।",
            ],
        },
        "advanced": {
            "sentences": [
                "वाक् चिकित्सा रोगियों के लिए बहुत सहायक होती है।",
                "नियमित अभ्यास से उच्चारण में सुधार होता है।",
            ],
        },
    },

    # ── TELUGU ───────────────────────────────────────────────────────────────
    "te": {
        "beginner": {
            "sounds": [
                "అ అ అ", "ఆ ఆ ఆ", "మ మ మ", "ప ప ప", "బ బ బ",
            ],
            "words": [
                "అమ్మ", "నీళ్ళు", "ఇల్లు", "చెయ్యి", "కాలు",
                "కన్ను", "చెవి", "ముక్కు", "నోరు", "మనసు",
            ],
            "sentences": [
                "అమ్మ ఇంట్లో ఉంది.",
                "నేను పాఠశాలకు వెళ్తాను.",
                "నీళ్ళు తాగండి.",
                "సూర్యుడు చాలా ప్రకాశవంతంగా ఉన్నాడు.",
            ],
        },
        "intermediate": {
            "words": [
                "మాట్లాడటం", "ఉచ్చారణ", "చికిత్స", "ఆసుపత్రి", "అర్థం",
            ],
            "sentences": [
                "ప్రతిరోజూ సాధన చేయడం చాలా ముఖ్యం.",
                "నెమ్మదిగా మరియు స్పష్టంగా మాట్లాడండి.",
                "నేను నా గొంతును మెరుగుపరచుకోవాలనుకుంటున్నాను.",
            ],
        },
        "advanced": {
            "sentences": [
                "స్పీచ్ థెరపీ రోగులకు చాలా సహాయకరంగా ఉంటుంది.",
                "నిరంతర సాధన ద్వారా ఉచ్చారణను మెరుగుపరచవచ్చు.",
            ],
        },
    },
}