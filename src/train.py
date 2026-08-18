import os
import pickle
import numpy as np
import pandas as pd
import mlflow
import mlflow.sklearn
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# 1. Chargement des données
print("Chargement des données...")
df = pd.read_csv("data/energy_consumption.csv")
df['Datetime'] = pd.to_datetime(df['Datetime'])

# 2. Feature Engineering
print("Prétraitement et création des features...")
df['hour'] = df['Datetime'].dt.hour
df['day_of_week'] = df['Datetime'].dt.dayofweek
df['month'] = df['Datetime'].dt.month
df['is_weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)

# Température simulée
np.random.seed(42)
df['temperature'] = 15 + 10 * np.sin((df['month'] - 3) * np.pi / 6) + 5 * np.sin((df['hour'] - 6) * np.pi / 12) + np.random.normal(0, 2, len(df))

# Consommation précédente
df['previous_consumption'] = df['kWh'].shift(1)
df = df.dropna().reset_index(drop=True)

features = ['hour', 'day_of_week', 'month', 'is_weekend', 'temperature', 'previous_consumption']
X = df[features]
y = df['kWh']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# 3. Entraînement et suivi MLflow
os.makedirs("models", exist_ok=True)
mlflow.set_experiment("EnergiAI_Prediction")

with mlflow.start_run():
    print("Entraînement du modèle de régression (Random Forest)...")
    model = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)
    mae = mean_absolute_error(y_test, predictions)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    r2 = r2_score(y_test, predictions)

    print(f"Métriques -> MAE: {mae:.2f} kWh | RMSE: {rmse:.2f} kWh | R²: {r2:.4f}")

    mlflow.log_params({"n_estimators": 100, "max_depth": 12})
    mlflow.log_metrics({"mae": mae, "rmse": rmse, "r2": r2})
    mlflow.sklearn.log_model(model, "random_forest_model")

    with open("models/model.pkl", "wb") as f:
        pickle.dump(model, f)

    # 4. Détection d'anomalies (Isolation Forest)
    print("Entraînement de la détection d'anomalies (Isolation Forest)...")
    anomaly_model = IsolationForest(contamination=0.03, random_state=42)
    anomaly_model.fit(X[features])

    with open("models/anomaly_model.pkl", "wb") as f:
        pickle.dump(anomaly_model, f)

print("Entraînement terminé avec succès ! Les modèles sont générés dans models/")