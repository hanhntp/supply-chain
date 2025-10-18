#!/bin/bash

# Supply Chain Smart Contract - Initialize
# This script initializes the deployed contract with an admin address

set -e

# Check arguments
if [ $# -lt 1 ]; then
    echo "Usage: $0 <ADMIN_ADDRESS> [network]"
    echo "Example: $0 GABC123... testnet"
    echo "Default network: testnet"
    exit 1
fi

ADMIN_ADDRESS=$1
NETWORK=${2:-testnet}

echo "🔧 Initializing Supply Chain Contract..."
echo "Admin: $ADMIN_ADDRESS"
echo "Network: $NETWORK"

# Navigate to project root
cd "$(dirname "$0")/.."

# Get contract ID
if [ "$NETWORK" = "mainnet" ]; then
    CONTRACT_FILE=".contract-id-mainnet"
else
    CONTRACT_FILE=".contract-id-testnet"
fi

if [ ! -f "$CONTRACT_FILE" ]; then
    echo "❌ Contract ID file not found: $CONTRACT_FILE"
    echo "Deploy the contract first with ./scripts/deploy-$NETWORK.sh"
    exit 1
fi

CONTRACT_ID=$(cat $CONTRACT_FILE)
echo "Contract ID: $CONTRACT_ID"

# Initialize the contract
echo "📝 Initializing contract..."
stellar contract invoke \
    --id $CONTRACT_ID \
    --network $NETWORK \
    --source default \
    -- \
    initialize \
    --admin $ADMIN_ADDRESS

echo ""
echo "======================================"
echo "✅ Contract Initialized Successfully!"
echo "======================================"
echo "Contract ID: $CONTRACT_ID"
echo "Admin: $ADMIN_ADDRESS"
echo "Network: $NETWORK"
echo ""
echo "The contract is now ready to use!"
echo "======================================"
