import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Shipments from './components/Shipments';
import AiAdvisor from './components/AiAdvisor';
import Login from './components/Login';
import { ViewState, InventoryItem, Shipment } from './types';
import { MOCK_INVENTORY, MOCK_SHIPMENTS } from './constants';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Lifting state up so it can be shared with AI Advisor
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [shipments, setShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard inventory={inventory} shipments={shipments} />;
      case 'inventory':
        return <Inventory items={inventory} setItems={setInventory} />;
      case 'shipments':
        return <Shipments shipments={shipments} />;
      case 'ai-advisor':
        return <AiAdvisor inventory={inventory} shipments={shipments} />;
      default:
        return <Dashboard inventory={inventory} shipments={shipments} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        onChangeView={(view) => {
            setCurrentView(view);
            setIsSidebarOpen(false); // Close sidebar on mobile when navigating
        }} 
        onLogout={() => setIsAuthenticated(false)}
        isOpen={isSidebarOpen}
      />
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
          title={currentView}
        />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;