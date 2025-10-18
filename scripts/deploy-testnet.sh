#!/bin/bash

# Supply Chain Smart Contract - Deploy to Testnet
# This script deploys the contract to Stellar Testnet

set -e

echo "🚀 Deploying Supply Chain Contract to Stellar Testnet..."

# Navigate to project root
cd "$(dirname "$0")/.."

# WASM file path
WASM_PATH="target/wasm32v1-none/release/supply_chain.optimized.wasm"

# Check if contract is built
if [ ! -f "$WASM_PATH" ]; then
    echo "❌ Contract not built. Run ./scripts/build.sh first"
    exit 1
fi

# Set network
NETWORK="testnet"
echo "🌐 Network: $NETWORK"

# Deploy the contract
echo "📤 Deploying contract..."
CONTRACT_ID=$(stellar contract deploy \
    --wasm $WASM_PATH \
    --network $NETWORK \
    --source default)

echo "✅ Contract deployed successfully!"
echo "📝 Contract ID: $CONTRACT_ID"

# Save contract ID to file
echo "$CONTRACT_ID" > .contract-id-testnet

# Generate TypeScript bindings
echo "🔗 Generating TypeScript bindings..."
stellar contract bindings typescript \
    --network $NETWORK \
    --contract-id $CONTRACT_ID \
    --output-dir ./bindings/typescript

echo ""
echo "======================================"
echo "🎉 Deployment Complete!"
echo "======================================"
echo "Contract ID: $CONTRACT_ID"
echo "Network: Stellar Testnet"
echo "Bindings: ./bindings/typescript"
echo ""
echo "Next steps:"
echo "1. Initialize the contract with: ./scripts/initialize.sh <ADMIN_ADDRESS>"
echo "2. Save the contract ID for your application"
echo "======================================"
