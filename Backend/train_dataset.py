import os
import numpy as np
from modules.features import extract_features

DATASET_PATH = "dataset"

X = []
y = []

# Example folder structure:
# dataset/
#   good/
#   average/
#   poor/

LABELS = {
    "good": 90,
    "average": 70,
    "poor": 50
}

for label in LABELS:
    folder = os.path.join(DATASET_PATH, label)

    for file in os.listdir(folder):
        if file.endswith(".wav"):
            path = os.path.join(folder, file)

            features = extract_features(path)

            X.append(features)
            y.append(LABELS[label])

X = np.array(X)
y = np.array(y)

np.save("X.npy", X)
np.save("y.npy", y)

print("Dataset created:", X.shape)