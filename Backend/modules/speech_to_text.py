import speech_recognition as sr

def recognize_speech(file_path):
    recognizer = sr.Recognizer()

    try:
        with sr.AudioFile(file_path) as source:
            audio = recognizer.record(source)

        text = recognizer.recognize_google(audio)
        return text

    except sr.UnknownValueError:
        return "Speech not recognized"

    except sr.RequestError:
        return "API unavailable"