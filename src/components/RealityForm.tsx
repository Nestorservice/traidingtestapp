import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useTestStore } from '../stores/useTestStore';
import { Reality } from '../types';
import { Save, CheckCircle, XCircle } from 'lucide-react';

interface RealityFormData {
  actualEntryPrice: number;
  actualExitPrice: number;
  actualEntryTime: string;
  actualExitTime: string;
  actualResult: number;
  actualDuration: number;
  executionTime: string;
}

interface RealityFormProps {
  predictionId: string | null;
}

const RealityForm: React.FC<RealityFormProps> = ({ predictionId }) => {
  const { currentSession, addReality } = useTestStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<RealityFormData>();
  
  const actualEntryPrice = watch('actualEntryPrice');
  const actualExitPrice = watch('actualExitPrice');
  
  const prediction = currentSession?.predictions.find(p => p.id === predictionId);
  
  const onSubmit = async (data: RealityFormData) => {
    if (!predictionId) {
      alert('Aucune prédiction sélectionnée');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      addReality({
        predictionId: predictionId,
        actualEntryPrice: data.actualEntryPrice,
        actualExitPrice: data.actualExitPrice,
        actualEntryTime: data.actualEntryTime,
        actualExitTime: data.actualExitTime,
        actualResult: data.actualResult,
        actualDuration: data.actualDuration,
        executionTime: data.executionTime,
      });
      
      reset();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!prediction) {
    return (
      <div className="text-center py-12">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Prédiction non trouvée</h3>
        <p className="text-slate-400">Impossible de charger la prédiction</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Saisir le Résultat Réel</h2>
          <p className="text-slate-400">Prédiction: {prediction.symbol} {prediction.direction}</p>
        </div>
      </div>

      {/* Prediction Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Prédiction Originale</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-slate-500">Prix d'entrée prédit</p>
            <p className="text-sm font-medium text-white">{prediction.entryPrice}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Prix de sortie prédit</p>
            <p className="text-sm font-medium text-white">{prediction.exitPrice}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Entrée prévue</p>
            <p className="text-sm font-medium text-white">
              {new Date(prediction.entryTime).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Sortie prévue</p>
            <p className="text-sm font-medium text-white">
              {new Date(prediction.exitTime).toLocaleString()}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Reality Form */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit(onSubmit)}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Résultat Réel</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Actual Entry Price */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Prix d'entrée réel
            </label>
            <input
              {...register('actualEntryPrice', { 
                required: 'Le prix d\'entrée réel est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.08500"
            />
            {errors.actualEntryPrice && <p className="text-red-400 text-sm mt-1">{errors.actualEntryPrice.message}</p>}
          </div>

          {/* Actual Exit Price */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Prix de sortie réel
            </label>
            <input
              {...register('actualExitPrice', { 
                required: 'Le prix de sortie réel est requis',
                min: { value: 0, message: 'Le prix doit être positif' }
              })}
              type="number"
              step="0.00001"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="1.08750"
            />
            {errors.actualExitPrice && <p className="text-red-400 text-sm mt-1">{errors.actualExitPrice.message}</p>}
          </div>

          {/* Actual Entry Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Heure d'entrée réelle
            </label>
            <input
              {...register('actualEntryTime', { required: 'L\'heure d\'entrée réelle est requise' })}
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.actualEntryTime && <p className="text-red-400 text-sm mt-1">{errors.actualEntryTime.message}</p>}
          </div>

          {/* Actual Exit Time */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Heure de sortie réelle
            </label>
            <input
              {...register('actualExitTime', { required: 'L\'heure de sortie réelle est requise' })}
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.actualExitTime && <p className="text-red-400 text-sm mt-1">{errors.actualExitTime.message}</p>}
          </div>

          {/* Actual Result */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Résultat (Profit/Perte)
            </label>
            <input
              {...register('actualResult', { required: 'Le résultat est requis' })}
              type="number"
              step="0.01"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="250.00"
            />
            {errors.actualResult && <p className="text-red-400 text-sm mt-1">{errors.actualResult.message}</p>}
          </div>

          {/* Actual Duration */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Durée réelle (minutes)
            </label>
            <input
              {...register('actualDuration', { 
                required: 'La durée réelle est requise',
                min: { value: 0, message: 'La durée doit être positive' }
              })}
              type="number"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="45"
            />
            {errors.actualDuration && <p className="text-red-400 text-sm mt-1">{errors.actualDuration.message}</p>}
          </div>

          {/* Execution Time */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Heure d'exécution
            </label>
            <input
              {...register('executionTime', { required: 'L\'heure d\'exécution est requise' })}
              type="datetime-local"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.executionTime && <p className="text-red-400 text-sm mt-1">{errors.executionTime.message}</p>}
          </div>
        </div>

        {/* Reality Preview */}
        {actualEntryPrice && actualExitPrice && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600/50"
          >
            <h4 className="text-sm font-medium text-slate-300 mb-2">Aperçu du résultat</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-slate-500">Écart prix d'entrée</p>
                <p className={`font-medium ${Math.abs(actualEntryPrice - prediction.entryPrice) < 0.001 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {(actualEntryPrice - prediction.entryPrice).toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Écart prix de sortie</p>
                <p className={`font-medium ${Math.abs(actualExitPrice - prediction.exitPrice) < 0.001 ? 'text-green-400' : 'text-yellow-400'}`}>
                  {(actualExitPrice - prediction.exitPrice).toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">P&L Prédit</p>
                <p className="font-medium text-white">
                  {((prediction.exitPrice - prediction.entryPrice) * (prediction.direction === 'BUY' ? 1 : -1)).toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-slate-500">P&L Réel</p>
                <p className="font-medium text-white">
                  {((actualExitPrice - actualEntryPrice) * (prediction.direction === 'BUY' ? 1 : -1)).toFixed(5)}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-green-800 text-white px-6 py-3 rounded-lg transition-colors"
          >
            <Save className="w-5 h-5" />
            <span>{isSubmitting ? 'Sauvegarde...' : 'Sauvegarder le résultat'}</span>
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default RealityForm;