import pandas as pd
from pathlib import Path

source = Path("dataset/document_scam_master_dataset.csv")
output = Path("dataset/job_scam_dataset.csv")

df = pd.read_csv(source)
df["scam_type"] = df["scam_type"].fillna("")

keywords = "Job|Recruitment|Offer|Interview|Employment|Career"

job_df = df[df["scam_type"].str.contains(keywords, case=False, regex=True)].copy()

job_df = job_df[["text", "label", "scam_type", "channel", "example_origin"]]
job_df = job_df.dropna(subset=["text", "label"])
job_df = job_df.drop_duplicates(subset=["text"])

job_df.to_csv(output, index=False)

print("Job dataset created:", output)
print("Total records:", len(job_df))
print("\nLabel distribution:")
print(job_df["label"].value_counts())
print("\nSource distribution:")
print(job_df["example_origin"].value_counts())
