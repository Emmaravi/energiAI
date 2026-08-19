import os
import pickle
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="EnergiAI API",
    description="API MLOps pour la prévision de consommation énergétique et la détection d'anomalies.",
    version="1.0.0"
)

# Configuration CORS pour autoriser le Frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = "models/model.pkl"
ANOMALY_MODEL_PATH = "models/anomaly_model.pkl"

if not os.path.exists(MODEL_PATH) or not os.path.exists(ANOMALY_MODEL_PATH):
    raise FileNotFoundError("Les fichiers modèles (.pkl) sont introuvables. Lancez 'python3 src/train.py' d'abord.")

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)

with open(ANOMALY_MODEL_PATH, "rb") as f:
    anomaly_model = pickle.load(f)

class EnergyFeatures(BaseModel):
    hour: int = Field(..., ge=0, le=23, description="Heure de la journée (0-23)", example=14)
    day_of_week: int = Field(..., ge=0, le=6, description="Jour de la semaine (0=Lundi, 6=Dimanche)", example=2)
    month: int = Field(..., ge=1, le=12, description="Mois (1-12)", example=8)
    is_weekend: int = Field(..., ge=0, le=1, description="1 si week-end, 0 sinon", example=0)
    temperature: float = Field(..., description="Température extérieure (°C)", example=22.5)
    previous_consumption: float = Field(..., description="Consommation de l'heure précédente (kWh)", example=210.0)

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur l'API EnergiAI !"}

@app.get("/health")
def health_check():
    return {"status": "ok", "models_loaded": True}

@app.post("/predict")
def predict_energy(data: EnergyFeatures):
    features = pd.DataFrame([[
        data.hour,
        data.day_of_week,
        data.month,
        data.is_weekend,
        data.temperature,
        data.previous_consumption
    ]], columns=['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 'previous_consumption'])

    prediction = model.predict(features)[0]
    return {"predicted_kwh": round(float(prediction), 2)}

@app.post("/detect-anomaly")
def detect_anomaly(data: EnergyFeatures):
    features = pd.DataFrame([[
        data.hour,
        data.day_of_week,
        data.month,
        data.is_weekend,
        data.temperature,
        data.previous_consumption
    ]], columns=['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 'previous_consumption'])

    anomaly_score = anomaly_model.predict(features)[0]
    return {"is_anomaly": bool(anomaly_score == -1)}