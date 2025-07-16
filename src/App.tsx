import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import SessionManager from './components/SessionManager';
import PredictionManager from './components/PredictionManager';
import Analytics from './components/Analytics';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'sessions':
        return <SessionManager />;
      case 'predictions':
        return <PredictionManager />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {renderContent()}
      </motion.div>
    </Layout>
  );
}

export default App;