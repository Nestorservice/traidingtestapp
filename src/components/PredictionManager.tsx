import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTestStore } from '../stores/useTestStore';
import { Plus, Edit3, Trash2, TrendingUp, TrendingDown, Target, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import PredictionForm from './PredictionForm';
import RealityForm from './RealityForm';

const PredictionManager: React.FC = () => {
  const { currentSession, deletePrediction } = useTestStore();
  const [activeTab, setActiveTab] = useState<'predictions' | 'form' | 'reality'>('predictions');
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);

  const handleAddReality = (predictionId: string) => {
    setSelectedPrediction(predictionId);
    setActiveTab('reality');
  };

  const PredictionCard: React.FC<{ prediction: any }> = ({ prediction }) => {
    const hasReality = currentSession?.realities.some(r => r.predictionId === prediction.id);
    const reality = currentSession?.realities.find(r => r.predictionId === prediction.id);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              prediction.direction === 'BUY' ? 'bg-green-500/20' : 'bg-red-500/20'
            }`}>
              {prediction.direction === 'BUY' ? (
                <TrendingUp className="w-5 h-5 text-green-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-400" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">{prediction.symbol}</h3>
              <p className="text-sm text-slate-400">{prediction.direction}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-full text-xs ${
              prediction.aiConfidence >= 80 ? 'bg-green-500/20 text-green-400' :
              prediction.aiConfidence >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-red-500/20 text-red-400'
            }`}>
              {prediction.aiConfidence}% confiance
            </div>
            <button
              onClick={() => deletePrediction(prediction.id)}
              className="p-1 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-xs text-slate-500">Prix d'entrée</p>
            <p className="text-sm font-medium text-white">{prediction.entryPrice}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Prix de sortie</p>
            <p className="text-sm font-medium text-white">{prediction.exitPrice}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Stop Loss</p>
            <p className="text-sm font-medium text-white">{prediction.stopLoss}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Take Profit</p>
            <p className="text-sm font-medium text-white">{prediction.takeProfit}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-xs text-slate-500">Entrée prévue</p>
            <p className="text-sm font-medium text-white">
              {format(new Date(prediction.entryTime), 'dd/MM/yyyy HH:mm')}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Sortie prévue</p>
            <p className="text-sm font-medium text-white">
              {format(new Date(prediction.exitTime), 'dd/MM/yyyy HH:mm')}
            </p>
          </div>
        </div>
        
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-1">Conditions de marché</p>
          <p className="text-sm text-slate-300">{prediction.marketConditions}</p>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
          <div className="flex items-center space-x-4 text-sm text-slate-400">
            <div className="flex items-center space-x-1">
              <Target className="w-4 h-4" />
              <span>R/R: {prediction.riskRewardRatio}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>Vol: {prediction.expectedVolatility}%</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {hasReality ? (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-green-400">✓ Résultat saisi</span>
                {reality && (
                  <span className={`text-xs px-2 py-1 rounded ${
                    reality.actualResult > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {reality.actualResult > 0 ? '+' : ''}{reality.actualResult.toFixed(2)}
                  </span>
                )}
              </div>
            ) : (
              <button
                onClick={() => handleAddReality(prediction.id)}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded transition-colors"
              >
                Ajouter résultat
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  if (!currentSession) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Aucune session active</h3>
        <p className="text-slate-400">Sélectionnez ou créez une session pour commencer</p>
      </div>
    );
  }

  if (activeTab === 'form') {
    return (
      <div>
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={() => setActiveTab('predictions')}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            ← Retour aux prédictions
          </button>
        </div>
        <PredictionForm />
      </div>
    );
  }

  if (activeTab === 'reality') {
    return (
      <div>
        <div className="flex items-center space-x-4 mb-6">
          <button
            onClick={() => {
              setActiveTab('predictions');
              setSelectedPrediction(null);
            }}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            ← Retour aux prédictions
          </button>
        </div>
        <RealityForm predictionId={selectedPrediction} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Prédictions</h2>
          <p className="text-slate-400">Session: {currentSession.name}</p>
        </div>
        <button
          onClick={() => setActiveTab('form')}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nouvelle prédiction</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 backdrop-blur-sm p-4 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 text-sm">Total prédictions</p>
          <p className="text-2xl font-bold text-white">{currentSession.predictions.length}</p>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-sm p-4 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 text-sm">Avec résultats</p>
          <p className="text-2xl font-bold text-white">{currentSession.realities.length}</p>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-sm p-4 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 text-sm">Confiance moy.</p>
          <p className="text-2xl font-bold text-white">
            {currentSession.predictions.length > 0 
              ? (currentSession.predictions.reduce((sum, p) => sum + p.aiConfidence, 0) / currentSession.predictions.length).toFixed(1)
              : 0}%
          </p>
        </div>
        <div className="bg-slate-800/50 backdrop-blur-sm p-4 rounded-lg border border-slate-700/50">
          <p className="text-slate-400 text-sm">R/R moyen</p>
          <p className="text-2xl font-bold text-white">
            {currentSession.predictions.length > 0 
              ? (currentSession.predictions.reduce((sum, p) => sum + p.riskRewardRatio, 0) / currentSession.predictions.length).toFixed(2)
              : 0}
          </p>
        </div>
      </div>

      {/* Predictions List */}
      <div className="space-y-4">
        {currentSession.predictions.map((prediction) => (
          <PredictionCard key={prediction.id} prediction={prediction} />
        ))}
      </div>

      {/* Empty State */}
      {currentSession.predictions.length === 0 && (
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Aucune prédiction</h3>
          <p className="text-slate-400 mb-6">Commencez par créer votre première prédiction</p>
          <button
            onClick={() => setActiveTab('form')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Créer une prédiction
          </button>
        </div>
      )}
    </div>
  );
};

export default PredictionManager;