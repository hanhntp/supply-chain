import { useState } from "react";
import { getContractClient } from "../contract";
import * as freighter from "../freighter";

interface ShipmentManagementProps {
  publicKey: string | null;
}

export function ShipmentManagement({ publicKey }: ShipmentManagementProps) {
  const [activeTab, setActiveTab] = useState<"create" | "update">("create");

  // Create shipment state
  const [productId, setProductId] = useState("");
  const [fromEntity, setFromEntity] = useState("");
  const [toEntity, setToEntity] = useState("");
  const [quantity, setQuantity] = useState("");

  // Update shipment state
  const [shipmentId, setShipmentId] = useState("");
  const [status, setStatus] = useState<number>(2);
  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const shipmentStatuses = [
    { value: 1, label: "Pending" },
    { value: 2, label: "In Transit" },
    { value: 3, label: "Delivered" },
    { value: 4, label: "Delayed" },
    { value: 5, label: "Cancelled" },
    { value: 6, label: "Disputed" },
  ];

  const handleCreateShipment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    if (!productId || !fromEntity || !toEntity || !quantity) {
      setError("Please fill in all fields");
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      setError("Quantity must be a positive number");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const client = getContractClient(publicKey);
      client.options.signTransaction = freighter.signTransaction;

      const tx = await client.create_shipment({
        product_id: BigInt(productId),
        from_entity: fromEntity,
        to_entity: toEntity,
        quantity: BigInt(qty),
      });

      const result = await tx.signAndSend();

      setSuccess(
        `Shipment created successfully! Transaction: ${result.slice(0, 8)}...`
      );
      setProductId("");
      setFromEntity("");
      setToEntity("");
      setQuantity("");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create shipment";
      setError(errorMessage);
      console.error("Shipment creation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateShipment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    if (!shipmentId || !location.trim()) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const client = getContractClient(publicKey);
      client.options.signTransaction = freighter.signTransaction;

      const tx = await client.update_shipment({
        shipment_id: BigInt(shipmentId),
        status,
        location,
      });

      const result = await tx.signAndSend();

      setSuccess(
        `Shipment updated successfully! Transaction: ${result.slice(0, 8)}...`
      );
      setShipmentId("");
      setLocation("");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update shipment";
      setError(errorMessage);
      console.error("Shipment update error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shipment-management">
      <h2>Shipment Management</h2>

      {!publicKey && (
        <div className="warning-message">
          Please connect your wallet to manage shipments.
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab ${activeTab === "create" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("create");
            setError(null);
            setSuccess(null);
          }}
        >
          Create Shipment
        </button>
        <button
          className={`tab ${activeTab === "update" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("update");
            setError(null);
            setSuccess(null);
          }}
        >
          Update Shipment
        </button>
      </div>

      {activeTab === "create" && (
        <form onSubmit={handleCreateShipment}>
          <div className="form-group">
            <label htmlFor="productId">Product ID</label>
            <input
              id="productId"
              type="number"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              placeholder="e.g., 1"
              min="0"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="fromEntity">From Entity (Address)</label>
            <input
              id="fromEntity"
              type="text"
              value={fromEntity}
              onChange={(e) => setFromEntity(e.target.value)}
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="toEntity">To Entity (Address)</label>
            <input
              id="toEntity"
              type="text"
              value={toEntity}
              onChange={(e) => setToEntity(e.target.value)}
              placeholder="GXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g., 100"
              min="1"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <button
            type="submit"
            disabled={!publicKey || loading}
            className="btn btn-primary"
          >
            {loading ? "Creating..." : "Create Shipment"}
          </button>
        </form>
      )}

      {activeTab === "update" && (
        <form onSubmit={handleUpdateShipment}>
          <div className="form-group">
            <label htmlFor="shipmentId">Shipment ID</label>
            <input
              id="shipmentId"
              type="number"
              value={shipmentId}
              onChange={(e) => setShipmentId(e.target.value)}
              placeholder="e.g., 1"
              min="0"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(Number(e.target.value))}
              disabled={!publicKey || loading}
              className="form-control"
            >
              {shipmentStatuses.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location">Current Location</label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Distribution Center, Chicago"
              disabled={!publicKey || loading}
              className="form-control"
            />
          </div>

          <button
            type="submit"
            disabled={!publicKey || loading}
            className="btn btn-primary"
          >
            {loading ? "Updating..." : "Update Shipment"}
          </button>
        </form>
      )}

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

      <div className="info-box">
        <p>
          <strong>Note:</strong> Shipments are automatically tracked with
          timestamps.
        </p>
        <p>
          If a shipment is delayed for more than 24 hours, an escalation is
          automatically created.
        </p>
      </div>
    </div>
  );
}
