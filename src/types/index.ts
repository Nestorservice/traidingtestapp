export interface Prediction {
  id: string;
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
  createdAt: string;
}

export interface Reality {
  id: string;
  predictionId: string;
  actualEntryPrice: number;
  actualExitPrice: number;
  actualEntryTime: string;
  actualExitTime: string;
  actualResult: number; // profit/loss
  actualDuration: number; // in minutes
  executionTime: string;
  createdAt: string;
}

export interface TestSession {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  predictions: Prediction[];
  realities: Reality[];
  accuracyScore?: number;
}

export interface AccuracyMetrics {
  priceAccuracy: number;
  timingAccuracy: number;
  directionAccuracy: number;
  profitLossAccuracy: number;
  overallAccuracy: number;
  totalTrades: number;
  successfulTrades: number;
  averageConfidence: number;
  averageRiskReward: number;
}

export interface PerformanceData {
  date: string;
  accuracy: number;
  trades: number;
  profit: number;
}