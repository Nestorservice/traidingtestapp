import React from 'react';
import { motion } from 'framer-motion';
import { useTestStore } from '../stores/useTestStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, Target, Clock, DollarSign, Award, Download } from 'lucide-react';

const Analytics: React.FC = () => {
  const { sessions, calculateAccuracy } = useTestStore();
  
  const aggregatedData = sessions.map(session => {
    const metrics = calculateAccuracy(session.id);
    return {
      sessionName: session.name,
      date: new Date(session.createdAt).toLocaleDateString(),
      ...metrics,
    };
  });

  const overallMetrics = aggregatedData.reduce((acc, session) => {
    return {
      totalTrades: acc.totalTrades + session.totalTrades,
      successfulTrades: acc.successfulTrades + session.successfulTrades,
      averageAccuracy: acc.averageAccuracy + session.overallAccuracy,
      totalProfit: acc.totalProfit + sessions.find(s => s.name === session.sessionName)?.realities.reduce((sum, r) => sum + r.actualResult, 0) || 0,
    };
  }, { totalTrades: 0, successfulTrades: 0, averageAccuracy: 0, totalProfit: 0 });

  if (sessions.length > 0) {
    overallMetrics.averageAccuracy = overallMetrics.averageAccuracy / sessions.length;
  }

  const radarData = aggregatedData.length > 0 ? [
    {
      metric: 'Prix',
      value: aggregatedData.reduce((sum, s) => sum + s.priceAccuracy, 0) / aggregatedData.length,
    },
    {
      metric: 'Direction',
      value: aggregatedData.reduce((sum, s) => sum + s.directionAccuracy, 0) / aggregatedData.length,
    },
    {
      metric: 'Timing',
      value: aggregatedData.reduce((sum, s) => sum + s.timingAccuracy, 0) / aggregatedData.length,
    },
    {
      metric: 'P&L',
      value: aggregatedData.reduce((sum, s) => sum + s.profitLossAccuracy, 0) / aggregatedData.length,
    },
  ] : [];

  const exportData = () => {
    const exportContent = {
      summary: overallMetrics,
      sessions: aggregatedData,
      timestamp: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(exportContent, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tradingai-analytics-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; subtitle: string; color: string }> = 
    ({ icon, title, value, subtitle, color }) => (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm font-medium">{title}</p>
            <p className={`text-2xl font-bold ${color} mt-1`}>{value}</p>
            <p className="text-slate-500 text-xs mt-1">{subtitle}</p>
          </div>
          <div className={`p-3 rounded-lg ${color.includes('green') ? 'bg-green-500/20' : 
                                           color.includes('blue') ? 'bg-blue-500/20' : 
                                           color.includes('yellow') ? 'bg-yellow-500/20' : 'bg-purple-500/20'}`}>
            {icon}
          </div>
        </div>
      </motion.div>
    );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Analytics Avancées</h2>
          <p className="text-slate-400">Analyse détaillée des performances TradingAI Pro</p>
        </div>
        <button
          onClick={exportData}
          className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Download className="w-5 h-5" />
          <span>Exporter</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Target className="w-6 h-6 text-green-400" />}
          title="Précision Globale"
          value={`${overallMetrics.averageAccuracy.toFixed(1)}%`}
          subtitle="Moyenne toutes sessions"
          color="text-green-400"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6 text-blue-400" />}
          title="Taux de Succès"
          value={`${overallMetrics.totalTrades > 0 ? (overallMetrics.successfulTrades / overallMetrics.totalTrades * 100).toFixed(1) : 0}%`}
          subtitle={`${overallMetrics.successfulTrades}/${overallMetrics.totalTrades} trades`}
          color="text-blue-400"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6 text-yellow-400" />}
          title="Profit Cumulé"
          value={`${overallMetrics.totalProfit.toFixed(2)}$`}
          subtitle="Toutes sessions"
          color="text-yellow-400"
        />
        <StatCard
          icon={<Award className="w-6 h-6 text-purple-400" />}
          title="Sessions Analysées"
          value={sessions.length.toString()}
          subtitle="Total sessions"
          color="text-purple-400"
        />
      </div>

      {/* Performance Evolution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-xl font-semibold text-white mb-4">Évolution de la Précision</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={aggregatedData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #374151',
                borderRadius: '8px',
                color: '#F3F4F6'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="overallAccuracy" 
              stroke="#3B82F6" 
              strokeWidth={3}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              name="Précision globale"
            />
            <Line 
              type="monotone" 
              dataKey="priceAccuracy" 
              stroke="#10B981" 
              strokeWidth={2}
              dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
              name="Précision prix"
            />
            <Line 
              type="monotone" 
              dataKey="directionAccuracy" 
              stroke="#F59E0B" 
              strokeWidth={2}
              dot={{ fill: '#F59E0B', strokeWidth: 2, r: 3 }}
              name="Précision direction"
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
        >
          <h3 className="text-xl font-semibold text-white mb-4">Performance par Métrique</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" stroke="#9CA3AF" />
              <PolarRadiusAxis 
                angle={90} 
                domain={[0, 100]} 
                stroke="#9CA3AF" 
                tickFormatter={(value) => `${value}%`}
              />
              <Radar 
                name="Précision" 
                dataKey="value" 
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F3F4F6'
                }}
                formatter={(value) => [`${value.toFixed(1)}%`, 'Précision']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Trades Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
        >
          <h3 className="text-xl font-semibold text-white mb-4">Distribution des Trades</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={aggregatedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="sessionName" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F3F4F6'
                }}
              />
              <Bar dataKey="totalTrades" fill="#3B82F6" name="Total trades" />
              <Bar dataKey="successfulTrades" fill="#10B981" name="Trades réussis" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Detailed Session Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-xl font-semibold text-white mb-4">Analyse Détaillée par Session</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-300 p-2">Session</th>
                <th className="text-left text-slate-300 p-2">Date</th>
                <th className="text-left text-slate-300 p-2">Trades</th>
                <th className="text-left text-slate-300 p-2">Succès</th>
                <th className="text-left text-slate-300 p-2">Prix</th>
                <th className="text-left text-slate-300 p-2">Direction</th>
                <th className="text-left text-slate-300 p-2">Timing</th>
                <th className="text-left text-slate-300 p-2">Global</th>
              </tr>
            </thead>
            <tbody>
              {aggregatedData.map((session, index) => (
                <tr key={index} className="border-b border-slate-700/50">
                  <td className="p-2 text-white font-medium">{session.sessionName}</td>
                  <td className="p-2 text-slate-400">{session.date}</td>
                  <td className="p-2 text-white">{session.totalTrades}</td>
                  <td className="p-2 text-white">{session.successfulTrades}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      session.priceAccuracy >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.priceAccuracy >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {session.priceAccuracy.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      session.directionAccuracy >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.directionAccuracy >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {session.directionAccuracy.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      session.timingAccuracy >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.timingAccuracy >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {session.timingAccuracy.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      session.overallAccuracy >= 80 ? 'bg-green-500/20 text-green-400' :
                      session.overallAccuracy >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {session.overallAccuracy.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;