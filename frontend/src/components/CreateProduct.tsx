import { useState } from "react";
import { getContractClient } from "../contract";
import * as freighter from "../freighter";

interface CreateProductProps {
  publicKey: string | null;
}

export function CreateProduct({ publicKey }: CreateProductProps) {
  const [name, setName] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!publicKey) {
      setError("Please connect your wallet first");
      return;
    }

    if (!name.trim() || !batchNumber.trim() || !quantity.trim()) {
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

      const tx = await client.create_product({
        name,
        batch_number: batchNumber,
        quantity: BigInt(qty),
      });

      const result = await tx.signAndSend();

      setSuccess(
        `Product created successfully! Transaction: ${result.slice(0, 8)}...`
      );
      setName("");
      setBatchNumber("");
      setQuantity("");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create product";
      setError(errorMessage);
      console.error("Product creation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-product">
      <h2>Create Product</h2>

      {!publicKey && (
        <div className="warning-message">
          Please connect your wallet to create a product.
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="productName">Product Name</label>
          <input
            id="productName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Organic Coffee Beans"
            disabled={!publicKey || loading}
            className="form-control"
          />
        </div>

        <div className="form-group">
          <label htmlFor="batchNumber">Batch Number</label>
          <input
            id="batchNumber"
            type="text"
            value={batchNumber}
            onChange={(e) => setBatchNumber(e.target.value)}
            placeholder="e.g., BATCH-2024-001"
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
            placeholder="e.g., 1000"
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
          {loading ? "Creating..." : "Create Product"}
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

      <div className="info-box">
        <p>
          <strong>Note:</strong> Only verified entities can create products.
        </p>
        <p>
          Products are automatically assigned a unique ID and tracked in the
          system.
        </p>
      </div>
    </div>
  );
}
