from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import numpy as np

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(BASE_DIR, "models", "phishing_model_v2.joblib")

model = None

try:
    if os.path.exists(MODEL_FILE):
        model = joblib.load(MODEL_FILE)
        print("AI/ML model loaded successfully!")
        print("Explainable ML feature enabled!")
    else:
        print("Model not found:", MODEL_FILE)
except Exception as e:
    print("Model loading error:", str(e))


def generate_explanation(text, prediction):
    if model is None:
        return {}

    try:
        vectorizer = model.named_steps["tfidf"]
        classifier = model.named_steps["classifier"]

        transformed = vectorizer.transform([text])
        features = vectorizer.get_feature_names_out()
        classes = list(classifier.classes_)
        predicted_index = classes.index(prediction)

        if len(classes) == 2:
            coefficients = classifier.coef_[0]

            if predicted_index == 0:
                coefficients = -coefficients
        else:
            coefficients = classifier.coef_[predicted_index]

        contributions = transformed.multiply(coefficients).tocoo()

        indicators = []

        for index, value in zip(contributions.col, contributions.data):
            if value > 0:
                indicators.append({
                    "term": str(features[index]),
                    "impact": round(float(value), 5)
                })

        indicators.sort(
            key=lambda item: item["impact"],
            reverse=True
        )

        top_indicators = indicators[:5]

        is_phishing = "phishing" in prediction.lower()

        if is_phishing:
            if top_indicators:
                words = ", ".join(
                    item["term"] for item in top_indicators[:3]
                )
                summary = (
                    "The machine learning model classified this content "
                    "as potentially suspicious. The following text features "
                    "contributed positively to this prediction: " + words + "."
                )
            else:
                summary = (
                    "The model detected suspicious language patterns, "
                    "but no individual feature had a strong positive contribution."
                )

            recommendations = [
                "Verify the sender using an independently obtained contact.",
                "Do not share OTPs, passwords or banking information.",
                "Do not pay registration, interview or security fees without verification.",
                "Avoid opening unknown links and attachments."
            ]
        else:
            summary = (
                "The machine learning model did not identify strong phishing "
                "indicators in this content. This does not guarantee that it is safe."
            )

            recommendations = [
                "Verify the sender and organisation independently.",
                "Do not share passwords, OTPs or sensitive personal information.",
                "Check website addresses before opening links.",
                "Be cautious of unexpected payment requests."
            ]

        return {
            "summary": summary,
            "indicators": top_indicators,
            "recommendations": recommendations,
            "method": "TF-IDF feature contribution with Logistic Regression",
            "explanationType": "Explainable Machine Learning"
        }

    except Exception as e:
        print("Explanation generation error:", str(e))
        return {
            "summary": "The model prediction is available, but feature-level explanation could not be generated.",
            "indicators": [],
            "recommendations": [
                "Verify the sender independently.",
                "Never share OTPs or passwords.",
                "Avoid unverified payment requests."
            ],
            "method": "Explanation unavailable",
            "explanationType": "Explainable Machine Learning"
        }


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok" if model is not None else "error",
        "model_loaded": model is not None,
        "ai_explanation_enabled": model is not None
    }), 200 if model is not None else 503


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({
            "error": "ML model is not loaded"
        }), 503

    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()

    if not text:
        return jsonify({
            "error": "Please provide message text"
        }), 400

    try:
        prediction = str(model.predict([text])[0])
        probabilities = model.predict_proba([text])[0]
        confidence = round(float(max(probabilities)) * 100, 2)

        is_phishing = "phishing" in prediction.lower()

        explanation = generate_explanation(text, prediction)

        return jsonify({
            "prediction": prediction,
            "verdict": (
                "Potential Scam Detected"
                if is_phishing
                else "No Scam Indicators Detected"
            ),
            "confidence": confidence,
            "message": (
                "This message contains suspicious patterns. Verify the sender and do not share money, OTP or personal details."
                if is_phishing else
                "No strong phishing patterns were detected. Still verify the sender before taking action."
            ),
            "aiExplanation": explanation,
            "modelNote": (
                "This is an explainable machine learning prediction using a "
                "model primarily trained on phishing email data. It is not a "
                "guarantee of safety or fraud."
            )
        })

    except Exception as e:
        print("Prediction error:", str(e))
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5001)),
        debug=False
    )

