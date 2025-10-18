#!/bin/bash

# Supply Chain Smart Contract - Complete Build and Deploy
# This is an all-in-one script for building and deploying to testnet

set -e

echo "🎯 Supply Chain Smart Contract - Full Deployment Process"
echo "=========================================================="

# Step 1: Build
echo ""
echo "Step 1: Building contract..."
./scripts/build.sh

# Step 2: Deploy to testnet
echo ""
echo "Step 2: Deploying to testnet..."
./scripts/deploy-testnet.sh

echo ""
echo "=========================================================="
echo "✅ Build and deployment complete!"
echo "=========================================================="
echo ""
echo "Contract ID saved to: .contract-id-testnet"
echo ""
echo "To initialize the contract, run:"
echo "  ./scripts/initialize.sh <YOUR_ADMIN_ADDRESS>"
echo ""
