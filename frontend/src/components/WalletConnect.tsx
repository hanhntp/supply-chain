import { useState, useEffect } from "react";
import * as freighter from "../freighter";

interface WalletConnectProps {
  onWalletChange: (publicKey: string | null) => void;
}

export function WalletConnect({ onWalletChange }: WalletConnectProps) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    const storedKey = freighter.getStoredPublicKey();
    if (storedKey) {
      const key = await freighter.getPublicKey();
      setPublicKey(key);
      onWalletChange(key);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if Freighter is installed first
      const isInstalled = await freighter.isConnected();
      if (!isInstalled) {
        setError("Freighter wallet is not installed. Please install it from the link below.");
        setLoading(false);
        return;
      }

      const key = await freighter.requestAccess();
      if (key) {
        setPublicKey(key);
        onWalletChange(key);
      } else {
        setError("Failed to get wallet address. Please try again.");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to connect wallet";
      setError(errorMessage);
      console.error("Wallet connection error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    freighter.disconnect();
    setPublicKey(null);
    onWalletChange(null);
  };

  const formatPublicKey = (key: string) => {
    return `${key.slice(0, 4)}...${key.slice(-4)}`;
  };

  return (
    <div className="wallet-connect">
      <div className="wallet-header">
        <h2>Wallet Connection</h2>
        {publicKey && (
          <div className="wallet-info">
            <span className="wallet-badge">
              Connected: {formatPublicKey(publicKey)}
            </span>
          </div>
        )}
      </div>

      <div className="wallet-actions">
        {!publicKey ? (
          <button
            onClick={handleConnect}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? "Connecting..." : "Connect Freighter Wallet"}
          </button>
        ) : (
          <button onClick={handleDisconnect} className="btn btn-secondary">
            Disconnect Wallet
          </button>
        )}
      </div>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="wallet-instructions">
        <p>
          <strong>Note:</strong> You need to have Freighter wallet installed to
          connect.
        </p>
        <a
          href="https://www.freighter.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="link"
        >
          Install Freighter Wallet
        </a>
      </div>
    </div>
  );
}
