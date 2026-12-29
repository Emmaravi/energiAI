import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, ListChecks, Sliders, AlertCircle, Lightbulb } from 'lucide-react';

function Instructions() {
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-4xl mx-auto mb-6 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-700/60 shadow-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-5 py-3 flex items-center justify-between text-sm text-slate-200 hover:bg-slate-800/50 transition"
      >
        <span className="flex items-center gap-2 font-medium">
          <HelpCircle className="w-4 h-4 text-emerald-400" />
          Mode d'emploi et guide d'utilisation
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="px-5 pb-5 pt-3 border-t border-slate-800/80 text-xs text-slate-300 space-y-4 leading-relaxed">
          {/* 1. Étapes */}
          <div>
            <h4 className="flex items-center gap-1.5 text-slate-100 font-semibold mb-1.5">
              <ListChecks className="w-3.5 h-3.5 text-emerald-400" />
              Étapes d'utilisation
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-slate-300">
              <li>Saisis les informations temporelles, la température et la consommation précédente dans le formulaire.</li>
              <li>Clique sur <strong className="text-emerald-400">Lancer la prédiction</strong> pour interroger l'API FastAPI.</li>
              <li>Consulte à droite la <strong className="text-slate-100">Consommation Estimée (kWh)</strong> et l'état de <strong className="text-slate-100">Détection d'Anomalie</strong> accompagné de son explication.</li>
            </ol>
          </div>

          {/* 2. Description des champs */}
          <div>
            <h4 className="flex items-center gap-1.5 text-slate-100 font-semibold mb-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-400" />
              Conventions des champs
            </h4>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 list-disc list-inside">
              <li><strong className="text-slate-100">Heure</strong> : entier de <code className="text-emerald-400">0</code> (minuit) à <code className="text-emerald-400">23</code>.</li>
              <li><strong className="text-slate-100">Jour</strong> : <code className="text-emerald-400">0</code> (lundi) à <code className="text-emerald-400">6</code> (dimanche).</li>
              <li><strong className="text-slate-100">Mois</strong> : de <code className="text-emerald-400">1</code> (janvier) à <code className="text-emerald-400">12</code> (décembre).</li>
              <li><strong className="text-slate-100">Week-end</strong> : <code className="text-emerald-400">0</code> (semaine) ou <code className="text-emerald-400">1</code> (week-end).</li>
              <li><strong className="text-slate-100">Température (°C)</strong> : nombre décimal (<code className="text-emerald-400">.</code> ou <code className="text-emerald-400">,</code> acceptés).</li>
              <li><strong className="text-slate-100">Conso. précédente</strong> : consommation de l'heure précédente en kWh (<code className="text-emerald-400">.</code> ou <code className="text-emerald-400">,</code> acceptés).</li>
            </ul>
          </div>

          {/* 3. Interprétation des résultats */}
          <div>
            <h4 className="flex items-center gap-1.5 text-slate-100 font-semibold mb-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-emerald-400" />
              Comment lire le résultat ?
            </h4>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-emerald-400">Statut Normal (vert)</strong> : le profil est cohérent avec les données d'entraînement.</li>
              <li><strong className="text-rose-400">Alerte : Anomalie ! (rouge)</strong> : le modèle a détecté un comportement atypique. Le message indique les causes probables (pic en pleine nuit entre 0h et 5h, conso précédente &gt; 500 kWh ou &lt; 50 kWh, température extrême &lt; 5 °C ou &gt; 35 °C, forte activité le week-end &gt; 400 kWh).</li>
            </ul>
          </div>

          {/* 4. Exemples rapides */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3">
            <h4 className="flex items-center gap-1.5 text-slate-100 font-semibold mb-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              Exemples pour tester
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
              <div>
                <p className="text-emerald-400 font-semibold">Cas normal</p>
                <p>Heure : 14 · Jour : 2 · Mois : 8 · Week-end : 0 · Temp. : 22.5 · Conso. préc. : 210.0</p>
              </div>
              <div>
                <p className="text-rose-400 font-semibold">Cas anormal</p>
                <p>Heure : 1 · Jour : 2 · Mois : 1 · Week-end : 0 · Temp. : 22.5 · Conso. préc. : 1260.8</p>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 italic">
            Astuce : si une erreur de communication apparaît, vérifie que le backend FastAPI est bien démarré sur <code className="text-slate-300">http://127.0.0.1:8000</code>.
          </p>
        </div>
      )}
    </div>
  );
}

export default Instructions;