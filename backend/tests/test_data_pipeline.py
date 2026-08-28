import pytest
import pandas as pd
import pickle
import os

MODEL_PATH = "models/model.pkl"
ANOMALY_MODEL_PATH = "models/anomaly_model.pkl"

def test_models_exist():
    assert os.path.exists(MODEL_PATH), "Le modèle de prédiction est introuvable."
    assert os.path.exists(ANOMALY_MODEL_PATH), "Le modèle d'anomalie est introuvable."

def test_anomaly_detection_extremes():
    with open(ANOMALY_MODEL_PATH, "rb") as f:
        anomaly_model = pickle.load(f)

    # Données normales vs aberrantes
    sample_normal = pd.DataFrame([[14, 2, 8, 0, 22.5, 210.0]], 
                                 columns=['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 'previous_consumption'])
    sample_extreme = pd.DataFrame([[3, 6, 8, 1, 5.0, 9500.0]], 
                                  columns=['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 'previous_consumption'])

    pred_normal = anomaly_model.predict(sample_normal)[0]
    pred_extreme = anomaly_model.predict(sample_extreme)[0]

    assert pred_normal == 1, "La donnée normale a été détectée comme anomalie par erreur."
    assert pred_extreme == -1, "La donnée extrême n'a pas été détectée comme anomalie."