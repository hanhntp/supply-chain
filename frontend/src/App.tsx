import { useState } from "react";
import "./App.css";
import { WalletConnect } from "./components/WalletConnect";
import { RegisterEntity } from "./components/RegisterEntity";
import { CreateProduct } from "./components/CreateProduct";
import { ShipmentManagement } from "./components/ShipmentManagement";
import { Dashboard } from "./components/Dashboard";

type Tab = "wallet" | "entity" | "product" | "shipment" | "dashboard";

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("wallet");
  const [publicKey, setPublicKey] = useState<string | null>(null);

  const tabs: { id: Tab; label: string }[] = [
    { id: "wallet", label: "Wallet" },
    { id: "entity", label: "Register Entity" },
    { id: "product", label: "Create Product" },
    { id: "shipment", label: "Manage Shipments" },
    { id: "dashboard", label: "Dashboard" },
  ];

  return (
    <div className="app">
      <header className="app-header">
        <h1>🚚 Supply Chain Management</h1>
        <p>Blockchain-powered supply chain tracking on Stellar</p>
      </header>

      <div className="app-container">
        <nav className="app-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`nav-button ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main className="app-content">
          {activeTab === "wallet" && (
            <WalletConnect onWalletChange={setPublicKey} />
          )}
          {activeTab === "entity" && <RegisterEntity publicKey={publicKey} />}
          {activeTab === "product" && <CreateProduct publicKey={publicKey} />}
          {activeTab === "shipment" && (
            <ShipmentManagement publicKey={publicKey} />
          )}
          {activeTab === "dashboard" && <Dashboard publicKey={publicKey} />}
        </main>
      </div>

      <footer className="app-footer">
        <p>
          Powered by Stellar Blockchain | Contract ID:{" "}
          <code>{import.meta.env.VITE_CONTRACT_ID.slice(0, 8)}...</code>
        </p>
      </footer>
    </div>
  );
}

export default App;
