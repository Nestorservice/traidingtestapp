import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTestStore } from '../stores/useTestStore';
import { Plus, Trash2, Play, Calendar, BarChart3, TrendingUp, Target } from 'lucide-react';
import { format } from 'date-fns';

const SessionManager: React.FC = () => {
  const { sessions, currentSession, createSession, deleteSession, setCurrentSession, calculateAccuracy } = useTestStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSessionName, setNewSessionName] = useState('');
  const [newSessionDescription, setNewSessionDescription] = useState('');

  const handleCreateSession = () => {
    if (newSessionName.trim()) {
      createSession(newSessionName, newSessionDescription);
      setNewSessionName('');
      setNewSessionDescription('');
      setShowCreateModal(false);
    }
  };

  const SessionCard: React.FC<{ session: any }> = ({ session }) => {
    const metrics = calculateAccuracy(session.id);
    const isActive = currentSession?.id === session.id;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border transition-all cursor-pointer ${
          isActive 
            ? 'border-blue-500/50 bg-blue-500/10' 
            : 'border-slate-700/50 hover:border-slate-600/50'
        }`}
        onClick={() => setCurrentSession(session)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h3 className="text-xl font-semibold text-white">{session.name}</h3>
              {isActive && (
                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
                  Active
                </span>
              )}
            </div>
            <p className="text-slate-400 text-sm mb-4">{session.description}</p>
            
            <div className="flex items-center space-x-4 text-sm text-slate-300">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{format(new Date(session.createdAt), 'dd/MM/yyyy')}</span>
              </div>
              <div className="flex items-center space-x-1">
                <BarChart3 className="w-4 h-4" />
                <span>{metrics.totalTrades} trades</span>
              </div>
              <div className="flex items-center space-x-1">
                <Target className="w-4 h-4" />
                <span className={`font-medium ${metrics.overallAccuracy >= 80 ? 'text-green-400' : 
                                                 metrics.overallAccuracy >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {metrics.overallAccuracy.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCurrentSession(session);
              }}
              className="p-2 text-blue-400 hover:text-blue-300 transition-colors"
            >
              <Play className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteSession(session.id);
              }}
              className="p-2 text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Metrics Preview */}
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-xs text-slate-500">Prix</p>
              <p className="text-sm font-medium text-white">{metrics.priceAccuracy.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Direction</p>
              <p className="text-sm font-medium text-white">{metrics.directionAccuracy.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Timing</p>
              <p className="text-sm font-medium text-white">{metrics.timingAccuracy.toFixed(1)}%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Succès</p>
              <p className="text-sm font-medium text-white">{metrics.successfulTrades}/{metrics.totalTrades}</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Sessions de Test</h2>
          <p className="text-slate-400">Gérez vos sessions de test TradingAI Pro</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Nouvelle Session</span>
        </button>
      </div>

      {/* Current Session Indicator */}
      {currentSession && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg"
        >
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <div>
              <p className="text-blue-400 font-medium">Session active: {currentSession.name}</p>
              <p className="text-slate-300 text-sm">Toutes les nouvelles prédictions seront ajoutées à cette session</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sessions.map((session) => (
          <SessionCard key={session.id} session={session} />
        ))}
      </div>

      {/* Empty State */}
      {sessions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Aucune session créée</h3>
          <p className="text-slate-400 mb-6">Commencez par créer votre première session de test</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Créer une session
          </button>
        </motion.div>
      )}

      {/* Create Session Modal */}
      {showCreateModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-800 p-6 rounded-xl max-w-md w-full border border-slate-700"
          >
            <h3 className="text-xl font-semibold text-white mb-4">Nouvelle Session</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Nom de la session
                </label>
                <input
                  type="text"
                  value={newSessionName}
                  onChange={(e) => setNewSessionName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ex: Test Stratégie Scalping"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  value={newSessionDescription}
                  onChange={(e) => setNewSessionDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Décrivez l'objectif de cette session..."
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleCreateSession}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Créer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default SessionManager;