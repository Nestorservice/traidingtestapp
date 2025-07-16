import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TestSession, Prediction, Reality, AccuracyMetrics } from '../types';

interface TestStore {
  sessions: TestSession[];
  currentSession: TestSession | null;
  isLoading: boolean;
  
  // Session management
  createSession: (name: string, description: string) => void;
  deleteSession: (sessionId: string) => void;
  setCurrentSession: (session: TestSession | null) => void;
  
  // Predictions
  addPrediction: (prediction: Omit<Prediction, 'id' | 'createdAt'>) => void;
  updatePrediction: (id: string, prediction: Partial<Prediction>) => void;
  deletePrediction: (id: string) => void;
  
  // Reality
  addReality: (reality: Omit<Reality, 'id' | 'createdAt'>) => void;
  updateReality: (id: string, reality: Partial<Reality>) => void;
  deleteReality: (id: string) => void;
  
  // Analytics
  calculateAccuracy: (sessionId: string) => AccuracyMetrics;
  getPerformanceData: () => any[];
}

export const useTestStore = create<TestStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSession: null,
      isLoading: false,
      
      createSession: (name, description) => {
        const newSession: TestSession = {
          id: Date.now().toString(),
          name,
          description,
          createdAt: new Date().toISOString(),
          predictions: [],
          realities: [],
        };
        
        set((state) => ({
          sessions: [...state.sessions, newSession],
          currentSession: newSession,
        }));
      },
      
      deleteSession: (sessionId) => {
        set((state) => ({
          sessions: state.sessions.filter(s => s.id !== sessionId),
          currentSession: state.currentSession?.id === sessionId ? null : state.currentSession,
        }));
      },
      
      setCurrentSession: (session) => {
        set({ currentSession: session });
      },
      
      addPrediction: (prediction) => {
        const newPrediction: Prediction = {
          ...prediction,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            predictions: [...state.currentSession.predictions, newPrediction],
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      updatePrediction: (id, updates) => {
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            predictions: state.currentSession.predictions.map(p => 
              p.id === id ? { ...p, ...updates } : p
            ),
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      deletePrediction: (id) => {
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            predictions: state.currentSession.predictions.filter(p => p.id !== id),
            realities: state.currentSession.realities.filter(r => r.predictionId !== id),
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      addReality: (reality) => {
        const newReality: Reality = {
          ...reality,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            realities: [...state.currentSession.realities, newReality],
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      updateReality: (id, updates) => {
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            realities: state.currentSession.realities.map(r => 
              r.id === id ? { ...r, ...updates } : r
            ),
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      deleteReality: (id) => {
        set((state) => {
          if (!state.currentSession) return state;
          
          const updatedSession = {
            ...state.currentSession,
            realities: state.currentSession.realities.filter(r => r.id !== id),
          };
          
          return {
            currentSession: updatedSession,
            sessions: state.sessions.map(s => s.id === updatedSession.id ? updatedSession : s),
          };
        });
      },
      
      calculateAccuracy: (sessionId) => {
        const session = get().sessions.find(s => s.id === sessionId);
        if (!session) return {
          priceAccuracy: 0,
          timingAccuracy: 0,
          directionAccuracy: 0,
          profitLossAccuracy: 0,
          overallAccuracy: 0,
          totalTrades: 0,
          successfulTrades: 0,
          averageConfidence: 0,
          averageRiskReward: 0,
        };
        
        const { predictions, realities } = session;
        const matchedPairs = predictions.map(p => ({
          prediction: p,
          reality: realities.find(r => r.predictionId === p.id),
        })).filter(pair => pair.reality);
        
        if (matchedPairs.length === 0) return {
          priceAccuracy: 0,
          timingAccuracy: 0,
          directionAccuracy: 0,
          profitLossAccuracy: 0,
          overallAccuracy: 0,
          totalTrades: predictions.length,
          successfulTrades: 0,
          averageConfidence: predictions.reduce((sum, p) => sum + p.aiConfidence, 0) / predictions.length,
          averageRiskReward: predictions.reduce((sum, p) => sum + p.riskRewardRatio, 0) / predictions.length,
        };
        
        // Calculate price accuracy
        const priceAccuracy = matchedPairs.reduce((sum, pair) => {
          const entryAccuracy = 1 - Math.abs(pair.prediction.entryPrice - pair.reality!.actualEntryPrice) / pair.prediction.entryPrice;
          const exitAccuracy = 1 - Math.abs(pair.prediction.exitPrice - pair.reality!.actualExitPrice) / pair.prediction.exitPrice;
          return sum + ((entryAccuracy + exitAccuracy) / 2);
        }, 0) / matchedPairs.length * 100;
        
        // Calculate direction accuracy
        const directionAccuracy = matchedPairs.reduce((sum, pair) => {
          const predictedProfit = (pair.prediction.exitPrice - pair.prediction.entryPrice) * (pair.prediction.direction === 'BUY' ? 1 : -1);
          const actualProfit = pair.reality!.actualResult;
          return sum + (Math.sign(predictedProfit) === Math.sign(actualProfit) ? 1 : 0);
        }, 0) / matchedPairs.length * 100;
        
        // Calculate timing accuracy
        const timingAccuracy = matchedPairs.reduce((sum, pair) => {
          const predictedDuration = new Date(pair.prediction.exitTime).getTime() - new Date(pair.prediction.entryTime).getTime();
          const actualDuration = pair.reality!.actualDuration * 60000; // Convert to ms
          return sum + (1 - Math.abs(predictedDuration - actualDuration) / Math.max(predictedDuration, actualDuration));
        }, 0) / matchedPairs.length * 100;
        
        // Calculate profit/loss accuracy
        const profitLossAccuracy = matchedPairs.reduce((sum, pair) => {
          const predictedProfit = (pair.prediction.exitPrice - pair.prediction.entryPrice) * (pair.prediction.direction === 'BUY' ? 1 : -1);
          const actualProfit = pair.reality!.actualResult;
          return sum + (1 - Math.abs(predictedProfit - actualProfit) / Math.max(Math.abs(predictedProfit), Math.abs(actualProfit)));
        }, 0) / matchedPairs.length * 100;
        
        const overallAccuracy = (priceAccuracy + directionAccuracy + timingAccuracy + profitLossAccuracy) / 4;
        const successfulTrades = matchedPairs.filter(pair => pair.reality!.actualResult > 0).length;
        
        return {
          priceAccuracy: Math.max(0, priceAccuracy),
          timingAccuracy: Math.max(0, timingAccuracy),
          directionAccuracy: Math.max(0, directionAccuracy),
          profitLossAccuracy: Math.max(0, profitLossAccuracy),
          overallAccuracy: Math.max(0, overallAccuracy),
          totalTrades: predictions.length,
          successfulTrades,
          averageConfidence: predictions.reduce((sum, p) => sum + p.aiConfidence, 0) / predictions.length,
          averageRiskReward: predictions.reduce((sum, p) => sum + p.riskRewardRatio, 0) / predictions.length,
        };
      },
      
      getPerformanceData: () => {
        const sessions = get().sessions;
        return sessions.map(session => {
          const metrics = get().calculateAccuracy(session.id);
          return {
            date: new Date(session.createdAt).toLocaleDateString(),
            accuracy: metrics.overallAccuracy,
            trades: metrics.totalTrades,
            profit: session.realities.reduce((sum, r) => sum + r.actualResult, 0),
          };
        });
      },
    }),
    {
      name: 'trading-ai-test-storage',
    }
  )
);