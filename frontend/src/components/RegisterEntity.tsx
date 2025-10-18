import { useState } from "react";
import { getContractClient } from "../contract";
import * as freighter from "../freighter";

interface RegisterEntityProps {
  publicKey: string | null;
}

export function RegisterEntity({ publicKey }: RegisterEntityProps) {
  const [entityType, setEntityType] = useState<string>("Supplier");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const entityTypes = [
    { value: "Supplier", label: "Supplier" },
    { value: "Manufacturer", label: "Manufacturer" },
    { value: "Distributor", label: "Distributor" },
    { value: "Retailer", label: "Retailer" },
    { value: "Consumer", label: "Consumer" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    if (!name.trim()) {
      setError("Please enter an entity name");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const client = getContractClient(publicKey);
      client.options.signTransaction = freighter.signTransaction;

      const tx = await client.register_entity({
        address: publicKey,
        name,
        entity_type: { tag: entityType },
      });

      const result = await tx.signAndSend();

      setSuccess(
        `Entity registered successfully! Transaction: ${result.slice(0, 8)}...`
      );
      setName("");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to register entity";
      setError(errorMessage);
      console.error("Registration error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-entity">
      <h2>Register Entity</h2>

      {!publicKey && (
        <div className="warning-message">
          Please connect your wallet to register an entity.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="entityType">Entity Type</label>
          <select
            id="entityType"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            disabled={!publicKey || loading}
            className="form-control"
          >
            {entityTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="name">Entity Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Acme Suppliers Inc."
            disabled={!publicKey || loading}
            className="form-control"
          />
        </div>

        <button
          type="submit"
          disabled={!publicKey || loading}
          className="btn btn-primary"
        >
          {loading ? "Registering..." : "Register Entity"}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          <strong>Success!</strong> {success}
        </div>
      )}
    </div>
  );
}
