import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useTestStore } from '../stores/useTestStore';
import { TrendingUp, Target, Clock, DollarSign, Award, AlertCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { sessions, calculateAccuracy, getPerformanceData } = useTestStore();
  
  const performanceData = getPerformanceData();
  
  const totalMetrics = sessions.reduce((acc, session) => {
    const metrics = calculateAccuracy(session.id);
    return {
      totalTrades: acc.totalTrades + metrics.totalTrades,
      successfulTrades: acc.successfulTrades + metrics.successfulTrades,
      totalAccuracy: acc.totalAccuracy + metrics.overallAccuracy,
      totalProfit: acc.totalProfit + session.realities.reduce((sum, r) => sum + r.actualResult, 0),
    };
  }, { totalTrades: 0, successfulTrades: 0, totalAccuracy: 0, totalProfit: 0 });
  
  const averageAccuracy = sessions.length > 0 ? totalMetrics.totalAccuracy / sessions.length : 0;
  const successRate = totalMetrics.totalTrades > 0 ? (totalMetrics.successfulTrades / totalMetrics.totalTrades) * 100 : 0;
  
  const accuracyDistribution = [
    { name: 'Excellent (>90%)', value: sessions.filter(s => calculateAccuracy(s.id).overallAccuracy > 90).length, color: '#10B981' },
    { name: 'Bon (70-90%)', value: sessions.filter(s => { const acc = calculateAccuracy(s.id).overallAccuracy; return acc >= 70 && acc <= 90; }).length, color: '#3B82F6' },
    { name: 'Moyen (50-70%)', value: sessions.filter(s => { const acc = calculateAccuracy(s.id).overallAccuracy; return acc >= 50 && acc < 70; }).length, color: '#F59E0B' },
    { name: 'Faible (<50%)', value: sessions.filter(s => calculateAccuracy(s.id).overallAccuracy < 50).length, color: '#EF4444' },
  ];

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
                                           color.includes('yellow') ? 'bg-yellow-500/20' : 'bg-red-500/20'}`}>
            {icon}
          </div>
        </div>
      </motion.div>
    );

  return (
    <div className="space-y-8">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Target className="w-6 h-6 text-green-400" />}
          title="Précision Moyenne"
          value={`${averageAccuracy.toFixed(1)}%`}
          subtitle="Toutes sessions confondues"
          color="text-green-400"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6 text-blue-400" />}
          title="Taux de Succès"
          value={`${successRate.toFixed(1)}%`}
          subtitle={`${totalMetrics.successfulTrades}/${totalMetrics.totalTrades} trades`}
          color="text-blue-400"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6 text-yellow-400" />}
          title="Profit Total"
          value={`${totalMetrics.totalProfit.toFixed(2)}$`}
          subtitle="Performance globale"
          color="text-yellow-400"
        />
        <StatCard
          icon={<Clock className="w-6 h-6 text-purple-400" />}
          title="Sessions Actives"
          value={sessions.length.toString()}
          subtitle="Sessions de test"
          color="text-purple-400"
        />
      </div>

      {/* Performance Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-xl font-semibold text-white mb-4">Évolution de la Performance</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={performanceData}>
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
              dataKey="accuracy" 
              stroke="#3B82F6" 
              strokeWidth={3}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profit by Session */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
        >
          <h3 className="text-xl font-semibold text-white mb-4">Profit par Session</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={performanceData}>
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
              <Bar dataKey="profit" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Accuracy Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
        >
          <h3 className="text-xl font-semibold text-white mb-4">Distribution de Précision</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={accuracyDistribution}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {accuracyDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F3F4F6'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700/50"
      >
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
          <Award className="w-5 h-5 mr-2" />
          Recommandations d'Amélioration
        </h3>
        <div className="space-y-3">
          {averageAccuracy < 70 && (
            <div className="flex items-start space-x-3 p-3 bg-red-500/10 rounded-lg border border-red-500/20">
              <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
              <div>
                <p className="text-red-400 font-medium">Précision faible détectée</p>
                <p className="text-slate-300 text-sm">
                  La précision moyenne est de {averageAccuracy.toFixed(1)}%. Considérez réviser les paramètres du modèle.
                </p>
              </div>
            </div>
          )}
          
          {successRate < 50 && (
            <div className="flex items-start space-x-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5" />
              <div>
                <p className="text-yellow-400 font-medium">Taux de succès à améliorer</p>
                <p className="text-slate-300 text-sm">
                  Seulement {successRate.toFixed(1)}% des trades sont profitables. Analysez les conditions de marché.
                </p>
              </div>
            </div>
          )}
          
          {sessions.length < 5 && (
            <div className="flex items-start space-x-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
              <div>
                <p className="text-blue-400 font-medium">Augmentez le nombre de tests</p>
                <p className="text-slate-300 text-sm">
                  Plus de sessions de test permettront une analyse plus précise des performances.
                </p>
              </div>
            </div>
          )}
          
          {averageAccuracy >= 80 && successRate >= 60 && (
            <div className="flex items-start space-x-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
              <Award className="w-5 h-5 text-green-400 mt-0.5" />
              <div>
                <p className="text-green-400 font-medium">Excellentes performances !</p>
                <p className="text-slate-300 text-sm">
                  Le système TradingAI Pro montre d'excellents résultats. Continuez le monitoring régulier.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;