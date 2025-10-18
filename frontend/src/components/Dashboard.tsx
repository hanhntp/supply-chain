import { useState } from "react";
import { getContractClient } from "../contract";

interface DashboardProps {
  publicKey: string | null;
}

export function Dashboard({ publicKey }: DashboardProps) {
  const [queryType, setQueryType] = useState<"entity" | "product" | "shipment">(
    "entity"
  );
  const [queryId, setQueryId] = useState("");
  const [queryAddress, setQueryAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any | null>(null);

  const entityTypes = [
    "Unknown",
    "Supplier",
    "Manufacturer",
    "Distributor",
    "Retailer",
    "Inspector",
  ];
  const productStatuses = [
    "Unknown",
    "Created",
    "InTransit",
    "Delivered",
    "Inspected",
    "Approved",
    "Recalled",
  ];
  const shipmentStatuses = [
    "Unknown",
    "Pending",
    "InTransit",
    "Delivered",
    "Delayed",
    "Cancelled",
    "Disputed",
  ];

  const formatTimestamp = (timestamp: bigint | number) => {
    const ts = Number(timestamp);
    return new Date(ts * 1000).toLocaleString();
  };

  const formatAddress = (addr: string) => {
    if (addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-6)}`;
  };

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const client = getContractClient(publicKey);

      if (queryType === "entity") {
        if (!queryAddress.trim()) {
          setError("Please enter an entity address");
          return;
        }
        const entity = await client.get_entity({ entity_address: queryAddress });
        setResult({ type: "entity", data: entity.result });
      } else if (queryType === "product") {
        if (!queryId.trim()) {
          setError("Please enter a product ID");
          return;
        }
        const product = await client.get_product({
          product_id: BigInt(queryId),
        });
        setResult({ type: "product", data: product.result });
      } else if (queryType === "shipment") {
        if (!queryId.trim()) {
          setError("Please enter a shipment ID");
          return;
        }
        const shipment = await client.get_shipment({
          shipment_id: BigInt(queryId),
        });
        setResult({ type: "shipment", data: shipment.result });
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to query data";
      setError(errorMessage);
      console.error("Query error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h2>Supply Chain Dashboard</h2>

      {!publicKey && (
        <div className="warning-message">
          Please connect your wallet to query supply chain data.
        </div>
      )}

      <form onSubmit={handleQuery}>
        <div className="form-group">
          <label>Query Type</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="entity"
                checked={queryType === "entity"}
                onChange={() => {
                  setQueryType("entity");
                  setResult(null);
                  setError(null);
                }}
                disabled={!publicKey || loading}
              />
              <span>Entity</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="product"
                checked={queryType === "product"}
                onChange={() => {
                  setQueryType("product");
                  setResult(null);
                  setError(null);
                }}
                disabled={!publicKey || loading}
              />
              <span>Product</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="shipment"
                checked={queryType === "shipment"}
                onChange={() => {
                  setQueryType("shipment");
                  setResult(null);
                  setError(null);
                }}
                disabled={!publicKey || loading}
              />
              <span>Shipment</span>
            </label>
          </div>
        </div>

        {queryType === "entity" && (
          <div className="form-group">
            <label htmlFor="queryAddress">Entity Address</label>
            <input
              id="queryAddress"
              type="text"
              value={queryAddress}
              onChange={(e) => setQueryAddress(e.target.value)}
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>
        )}

        {(queryType === "product" || queryType === "shipment") && (
          <div className="form-group">
            <label htmlFor="queryId">
              {queryType === "product" ? "Product ID" : "Shipment ID"}
            </label>
            <input
              id="queryId"
              type="number"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="e.g., 1"
              min="0"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={!publicKey || loading}
          className="btn btn-primary"
        >
          {loading ? "Querying..." : "Query"}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && result.type === "entity" && (
        <div className="result-box">
          <h3>Entity Details</h3>
          <div className="result-grid">
            <div className="result-item">
              <strong>Type:</strong> {entityTypes[result.data.entity_type] || "Unknown"}
            </div>
            <div className="result-item">
              <strong>Name:</strong> {result.data.name}
            </div>
            <div className="result-item">
              <strong>Location:</strong> {result.data.location}
            </div>
            <div className="result-item">
              <strong>Verified:</strong>{" "}
              <span
                className={`badge ${
                  result.data.verified ? "badge-success" : "badge-warning"
                }`}
              >
                {result.data.verified ? "Yes" : "No"}
              </span>
            </div>
            <div className="result-item">
              <strong>Registration Time:</strong>{" "}
              {formatTimestamp(result.data.registration_time)}
            </div>
          </div>
        </div>
      )}

      {result && result.type === "product" && (
        <div className="result-box">
          <h3>Product Details</h3>
          <div className="result-grid">
            <div className="result-item">
              <strong>ID:</strong> {result.data.id.toString()}
            </div>
            <div className="result-item">
              <strong>Name:</strong> {result.data.name}
            </div>
            <div className="result-item">
              <strong>Batch Number:</strong> {result.data.batch_number}
            </div>
            <div className="result-item">
              <strong>Manufacturer:</strong>{" "}
              {formatAddress(result.data.manufacturer)}
            </div>
            <div className="result-item">
              <strong>Quantity:</strong> {result.data.quantity.toString()}
            </div>
            <div className="result-item">
              <strong>Status:</strong>{" "}
              <span className="badge badge-info">
                {productStatuses[result.data.status] || "Unknown"}
              </span>
            </div>
            <div className="result-item">
              <strong>Creation Time:</strong>{" "}
              {formatTimestamp(result.data.creation_time)}
            </div>
          </div>
        </div>
      )}

      {result && result.type === "shipment" && (
        <div className="result-box">
          <h3>Shipment Details</h3>
          <div className="result-grid">
            <div className="result-item">
              <strong>ID:</strong> {result.data.id.toString()}
            </div>
            <div className="result-item">
              <strong>Product ID:</strong> {result.data.product_id.toString()}
            </div>
            <div className="result-item">
              <strong>From Entity:</strong>{" "}
              {formatAddress(result.data.from_entity)}
            </div>
            <div className="result-item">
              <strong>To Entity:</strong> {formatAddress(result.data.to_entity)}
            </div>
            <div className="result-item">
              <strong>Quantity:</strong> {result.data.quantity.toString()}
            </div>
            <div className="result-item">
              <strong>Status:</strong>{" "}
              <span className="badge badge-info">
                {shipmentStatuses[result.data.status] || "Unknown"}
              </span>
            </div>
            <div className="result-item">
              <strong>Current Location:</strong> {result.data.current_location}
            </div>
            <div className="result-item">
              <strong>Created At:</strong>{" "}
              {formatTimestamp(result.data.created_at)}
            </div>
            <div className="result-item">
              <strong>Updated At:</strong>{" "}
              {formatTimestamp(result.data.updated_at)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
