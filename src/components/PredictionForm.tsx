import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useTestStore } from '../stores/useTestStore';
import { Prediction } from '../types';
import { Save, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface PredictionFormData {
  symbol: string;
  direction: 'BUY' | 'SELL';
  entryPrice: number;
  exitPrice: number;
  entryTime: string;
  exitTime: string;
  stopLoss: number;
  takeProfit: number;
  aiConfidence: number;
  riskRewardRatio: number;
  marketConditions: string;
  expectedVolatility: number;
}

const PredictionForm: React.FC = () => {
  const { currentSession, addPrediction } = useTestStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<PredictionFormData>();
  
  const direction = watch('direction');
  const entryPrice = watch('entryPrice');
  const exitPrice = watch('exitPrice');
  
  const calculateRiskReward = () => {
    if (!entryPrice || !exitPrice) return 0;
    const risk = Math.abs(entryPrice - exitPrice);
    const reward = Math.abs(exitPrice - entryPrice);
    return reward / risk;
  };

  const onSubmit = async (data: PredictionFormData) => {
    if (!currentSession) {
      alert('Veuillez sélectionner une session de test');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      addPrediction({
        symbol: data.symbol.toUpperCase(),
        direction: data.direction,
        entryPrice: data.entryPrice,
        exitPrice: data.exitPrice,
        entryTime: data.entryTime,
        exitTime: data.exitTime,
        stopLoss: data.stopLoss,
        takeProfit: data.takeProfit,
        aiConfidence: data.aiConfidence,
        riskRewardRatio: data.riskRewardRatio,
        marketConditions: data.marketConditions,
        expectedVolatility: data.expectedVolatility,
      });
      
      reset();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setIsSubmitting(false);
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Nouvelle Prédiction</h2>
          <p className="text-slate-400">Session active: {currentSession.name}</p>
        </div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit(onSubmit)}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Symbol */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Symbole
            </label>
            <input
              {...register('symbol', { required: 'Le symbole est requis' })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="ex: EURUSD"
            />
            {errors.symbol && <p className="text-red-400 text-sm mt-1">{errors.symbol.message}</p>}
          </div>

          {/* Direction */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Direction
            </label>
            <select
              {...register('direction', { required: 'La direction est requise' })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Sélectionner...</option>
              <option value="BUY">BUY (Long)</option>
              <option value="SELL">SELL (Short)</option>
            </select>
            {errors.direction && <p className="text-red-400 text-sm mt-1">{errors.direction.message}</p>}
          </div>

          {/* Entry Price */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Prix d'entrée
            </label>
            <input
              {...register('entryPrice', { 
                required: 'Le prix d\'entrée est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.08500"
            />
            {errors.entryPrice && <p className="text-red-400 text-sm mt-1">{errors.entryPrice.message}</p>}
          </div>

          {/* Exit Price */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Prix de sortie
            </label>
            <input
              {...register('exitPrice', { 
                required: 'Le prix de sortie est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.08750"
            />
            {errors.exitPrice && <p className="text-red-400 text-sm mt-1">{errors.exitPrice.message}</p>}
          </div>

          {/* Entry Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Heure d'entrée
            </label>
            <input
              {...register('entryTime', { required: 'L\'heure d\'entrée est requise' })}
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.entryTime && <p className="text-red-400 text-sm mt-1">{errors.entryTime.message}</p>}
          </div>

          {/* Exit Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Heure de sortie
            </label>
            <input
              {...register('exitTime', { required: 'L\'heure de sortie est requise' })}
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.exitTime && <p className="text-red-400 text-sm mt-1">{errors.exitTime.message}</p>}
          </div>

          {/* Stop Loss */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Stop Loss
            </label>
            <input
              {...register('stopLoss', { 
                required: 'Le stop loss est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.08250"
            />
            {errors.stopLoss && <p className="text-red-400 text-sm mt-1">{errors.stopLoss.message}</p>}
          </div>

          {/* Take Profit */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Take Profit
            </label>
            <input
              {...register('takeProfit', { 
                required: 'Le take profit est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.09000"
            />
            {errors.takeProfit && <p className="text-red-400 text-sm mt-1">{errors.takeProfit.message}</p>}
          </div>

          {/* AI Confidence */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Confiance IA (%)
            </label>
            <input
              {...register('aiConfidence', { 
                required: 'La confiance IA est requise',
                min: { value: 0, message: 'Minimum 0%' },
                max: { value: 100, message: 'Maximum 100%' }
              })}
              type="number"
              min="0"
              max="100"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="85"
            />
            {errors.aiConfidence && <p className="text-red-400 text-sm mt-1">{errors.aiConfidence.message}</p>}
          </div>

          {/* Risk/Reward Ratio */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Ratio Risk/Reward
            </label>
            <input
              {...register('riskRewardRatio', { 
                required: 'Le ratio risk/reward est requis',
                min: { value: 0, message: 'Le ratio doit être positif' }
              })}
              type="number"
              step="0.01"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="2.5"
            />
            {errors.riskRewardRatio && <p className="text-red-400 text-sm mt-1">{errors.riskRewardRatio.message}</p>}
          </div>

          {/* Expected Volatility */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Volatilité attendue (%)
            </label>
            <input
              {...register('expectedVolatility', { 
                required: 'La volatilité attendue est requise',
                min: { value: 0, message: 'Minimum 0%' }
              })}
              type="number"
              step="0.01"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.25"
            />
            {errors.expectedVolatility && <p className="text-red-400 text-sm mt-1">{errors.expectedVolatility.message}</p>}
          </div>

          {/* Market Conditions */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Conditions de marché
            </label>
            <textarea
              {...register('marketConditions', { required: 'Les conditions de marché sont requises' })}
              rows={3}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Décrivez les conditions de marché prévues..."
            />
            {errors.marketConditions && <p className="text-red-400 text-sm mt-1">{errors.marketConditions.message}</p>}
          </div>
        </div>

        {/* Prediction Preview */}
        {direction && entryPrice && exitPrice && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600/50"
          >
            <h4 className="text-sm font-medium text-slate-300 mb-2">Aperçu de la prédiction</h4>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                {direction === 'BUY' ? (
                  <TrendingUp className="w-4 h-4 text-green-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-400" />
                )}
                <span className="text-white">{direction}</span>
              </div>
              <div className="text-slate-300">
                {entryPrice} → {exitPrice}
              </div>
              <div className="text-slate-300">
                P&L: {((exitPrice - entryPrice) * (direction === 'BUY' ? 1 : -1)).toFixed(5)}
              </div>
              <div className="text-slate-300">
                R/R: {calculateRiskReward().toFixed(2)}
              </div>
            </div>
          </motion.div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <Save className="w-5 h-5" />
            <span>{isSubmitting ? 'Sauvegarde...' : 'Sauvegarder la prédiction'}</span>
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default PredictionForm;