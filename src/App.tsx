import { useEffect, useMemo, useState, type FC } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import Inventory from "./components/Inventory";
import Shipments from "./components/Shipments";
import AiAdvisor from "./components/LogisticsAdvisor";
import Login from "./components/Login";
import type { ViewState, InventoryItem, Shipment } from "./types";
import { MOCK_INVENTORY, MOCK_SHIPMENTS } from "./constants";

const App: FC = () => {
  const inventoryStorageKey = "logichain_inventory";
  const authStorageKey = "logichain_session";

  const initialIsAuthenticated = useMemo(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(authStorageKey) === "true";
    } catch {
      return false;
    }
  }, []);

  const [isAuthenticated, setIsAuthenticated] = useState(
    initialIsAuthenticated
  );
  const [currentView, setCurrentView] = useState<ViewState>("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Lifting state up so it can be shared with AI Advisor
  const initialInventory = useMemo<InventoryItem[]>(() => {
    if (typeof window === "undefined") return MOCK_INVENTORY;
    try {
      const raw = window.localStorage.getItem(inventoryStorageKey);
      if (!raw) return MOCK_INVENTORY;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return MOCK_INVENTORY;
      return parsed as InventoryItem[];
    } catch {
      return MOCK_INVENTORY;
    }
  }, []);

  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [shipments, setShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        inventoryStorageKey,
        JSON.stringify(inventory)
      );
    } catch {
      // ignore storage errors (quota/private mode)
    }
  }, [inventory]);

  if (!isAuthenticated) {
    return (
      <Login
        onLogin={() => {
          setIsAuthenticated(true);
          try {
            window.localStorage.setItem(authStorageKey, "true");
          } catch {
            // ignore storage errors
          }
        }}
      />
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case "dashboard":
        return <Dashboard inventory={inventory} shipments={shipments} />;
      case "inventory":
        return <Inventory items={inventory} setItems={setInventory} />;
      case "shipments":
        return <Shipments shipments={shipments} />;
      case "ai-advisor":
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
        onLogout={() => {
          setIsAuthenticated(false);
          try {
            window.localStorage.removeItem(authStorageKey);
          } catch {
            // ignore storage errors
          }
        }}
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
          <div className="max-w-7xl mx-auto">{renderContent()}</div>
        </main>
      </div>
    </div>
  );
};

export default App;
