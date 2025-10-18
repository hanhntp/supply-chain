#!/bin/bash

# Supply Chain Smart Contract - Deploy to Mainnet
# This script deploys the contract to Stellar Mainnet
# ⚠️  WARNING: This will deploy to MAINNET - use with caution!

set -e

echo "⚠️  WARNING: Deploying to MAINNET"
echo "Press Ctrl+C to cancel, or wait 5 seconds to continue..."
sleep 5

echo "🚀 Deploying Supply Chain Contract to Stellar Mainnet..."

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
NETWORK="mainnet"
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
echo "$CONTRACT_ID" > .contract-id-mainnet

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
echo "Network: Stellar Mainnet"
echo "Bindings: ./bindings/typescript"
echo ""
echo "⚠️  IMPORTANT: Save the contract ID securely!"
echo ""
echo "Next steps:"
echo "1. Initialize the contract with: ./scripts/initialize.sh <ADMIN_ADDRESS> mainnet"
echo "2. Save the contract ID for your application"
echo "3. Verify the deployment on Stellar Expert"
echo "======================================"
