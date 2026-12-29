import React, { useState } from 'react';
import { Activity, AlertTriangle, Zap, Thermometer, Calendar, Clock } from 'lucide-react';

function App() {
  const [formData, setFormData] = useState({
    hour: 14,
    day_of_week: 2,
    month: 8,
    is_weekend: 0,
    temperature: "22.5",
    previous_consumption: "210.0"
  });

  const [prediction, setPrediction] = useState(null);
  const [anomaly, setAnomaly] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    // On met simplement à jour l'état visuel tel que tapé par l'utilisateur
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 1. Nettoyage et conversion stricte juste avant l'envoi
    const tempParsed = parseFloat(String(formData.temperature).replace(',', '.'));
    const consoParsed = parseFloat(String(formData.previous_consumption).replace(',', '.'));

    const payload = {
      hour: parseInt(formData.hour, 10) || 0,
      day_of_week: parseInt(formData.day_of_week, 10) || 0,
      month: parseInt(formData.month, 10) || 0,
      is_weekend: parseInt(formData.is_weekend, 10) || 0,
      temperature: isNaN(tempParsed) ? 0 : tempParsed,
      previous_consumption: isNaN(consoParsed) ? 0 : consoParsed
    };

    try {
      const resPred = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (!resPred.ok) throw new Error("Erreur prédiction API");
      const dataPred = await resPred.json();
      setPrediction(dataPred.predicted_kwh);

      const resAnom = await fetch('http://127.0.0.1:8000/detect-anomaly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!resAnom.ok) throw new Error("Erreur anomalie API");
      const dataAnom = await resAnom.json();
      setAnomaly(dataAnom.is_anomaly);
      setExplanation(dataAnom.explanation);
    } catch (err) {
      console.error(err);
      alert("Erreur de communication avec FastAPI.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6">
      <header className="max-w-4xl mx-auto mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <Zap className="w-8 h-8 text-emerald-400" />
          <h1 className="text-2xl font-bold tracking-wider">EnergiAI <span className="text-emerald-400 text-sm font-normal">Dashboard</span></h1>
        </div>
        <div className="text-xs bg-slate-800 px-3 py-1 rounded-full text-emerald-400 border border-emerald-500/30">
          ● API FastAPI
        </div>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 shadow-xl">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" /> Données d'entrée
          </h2>
          
          <form onSubmit={handlePredict} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 flex items-center gap-1 mb-1"><Clock className="w-3.5 h-3.5"/> Heure (0-23)</label>
              <input type="number" name="hour" value={formData.hour} onChange={handleChange} min="0" max="23" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1"><Calendar className="w-3.5 h-3.5"/> Jour (0-6)</label>
                <input type="number" name="day_of_week" value={formData.day_of_week} onChange={handleChange} min="0" max="6" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Mois (1-12)</label>
                <input type="number" name="month" value={formData.month} onChange={handleChange} min="1" max="12" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Week-end (0/1)</label>
                <input type="number" name="is_weekend" value={formData.is_weekend} onChange={handleChange} min="0" max="1" className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
              </div>
              <div>
                <label className="text-xs text-slate-400 flex items-center gap-1 mb-1"><Thermometer className="w-3.5 h-3.5"/> Temp. (°C)</label>
                {/* Passage en type text pour contourner les bugs HTML5 */}
                <input type="text" inputMode="decimal" name="temperature" value={formData.temperature} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 mb-1 block">Conso. précédente (kWh)</label>
              {/* Passage en type text */}
              <input type="text" inputMode="decimal" name="previous_consumption" value={formData.previous_consumption} onChange={handleChange} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-400" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-emerald-500 hover:bg-emerald-600 font-semibold text-slate-950 py-3 rounded-lg transition duration-200 mt-2 shadow-lg shadow-emerald-500/20">
              {loading ? "Analyse..." : "Lancer la prédiction"}
            </button>
          </form>
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 shadow-xl flex-1 flex flex-col justify-center items-center text-center">
            <h3 className="text-sm text-slate-400 uppercase tracking-wider mb-2">Consommation Estimée</h3>
            <div className="text-4xl font-extrabold text-emerald-400">
              {prediction !== null ? `${prediction} kWh` : "---"}
            </div>
          </div>

          <div className={`p-6 rounded-2xl border shadow-xl flex items-start justify-between gap-4 ${
            anomaly === null ? 'bg-slate-800/50 border-slate-700/50' : 
            anomaly ? 'bg-rose-950/30 border-rose-500/50 text-rose-200' : 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
          }`}>
            <div>
              <h3 className="text-sm uppercase tracking-wider text-slate-400">Détection d'Anomalie</h3>
              <p className="text-lg font-bold mt-1">
                {anomaly === null ? "Non analysé" : anomaly ? "Alerte : Anomalie !" : "Statut Normal"}
              </p>
              {explanation && (
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {explanation}
                </p>
              )}
            </div>
            {anomaly !== null && (
              <div className="shrink-0 mt-1">
                {anomaly ? <AlertTriangle className="w-8 h-8 text-rose-400" /> : <Activity className="w-8 h-8 text-emerald-400" />}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;