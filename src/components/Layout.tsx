import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Settings, BarChart3, FileText } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'sessions', label: 'Sessions', icon: FileText },
    { id: 'predictions', label: 'Prédictions', icon: TrendingUp },
    { id: 'analytics', label: 'Analytics', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                TradingAI Test Suite
              </h1>
              <p className="text-slate-300">
                Plateforme de test et validation pour TradingAI Pro
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-green-500/20 px-4 py-2 rounded-full">
                <span className="text-green-400 font-semibold">
                  🟢 Système Actif
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-2 bg-slate-800/50 backdrop-blur-sm p-2 rounded-xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};

export default Layout;