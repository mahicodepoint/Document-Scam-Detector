import pandas as pd
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)

DATA_FILE = Path("dataset/fake_job_postings.csv")
MODEL_FILE = Path("models/job_scam_model.joblib")

df = pd.read_csv(DATA_FILE)

TEXT_COLUMNS = [
    "title",
    "company_profile",
    "description",
    "requirements",
    "benefits",
    "salary_range",
    "employment_type",
    "required_experience",
    "required_education",
    "industry",
    "function",
    "location"
]

df = df.dropna(subset=["fraudulent"])
df = df[df["fraudulent"].isin([0, 1])].copy()

X = df[TEXT_COLUMNS].fillna("").astype(str).agg(" ".join, axis=1)
y = df["fraudulent"].astype(int)

valid = X.str.strip().ne("")
X = X[valid]
y = y[valid]

print("Total records:", len(X))
print("\nClass distribution:")
print(y.value_counts().rename({0: "Legitimate", 1: "Fraudulent"}))

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

model = Pipeline([
    ("tfidf", TfidfVectorizer(
        max_features=30000,
        ngram_range=(1, 2),
        min_df=2,
        sublinear_tf=True,
        strip_accents="unicode"
    )),
    ("classifier", LogisticRegression(
        max_iter=1500,
        class_weight="balanced",
        random_state=42
    ))
])

print("\nTraining dedicated Job Scam ML model...")
model.fit(X_train, y_train)

predictions = model.predict(X_test)

print("\nAccuracy:", round(accuracy_score(y_test, predictions) * 100, 2), "%")

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    labels=[0, 1],
    target_names=["Legitimate Job", "Fraudulent Job"],
    zero_division=0
))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions, labels=[0, 1]))

MODEL_FILE.parent.mkdir(parents=True, exist_ok=True)
joblib.dump(model, MODEL_FILE)

print("\nNew Job Scam model saved:", MODEL_FILE)
print("Existing phishing model remains unchanged.")
