#!/bin/bash

# Supply Chain Smart Contract Build Script
# This script builds and optimizes the Soroban smart contract

set -e

echo "🔨 Building Supply Chain Smart Contract..."

# Navigate to project root
cd "$(dirname "$0")/.."

# Build the contract
echo "📦 Building contract..."
stellar contract build

# The actual WASM file path from the build
WASM_PATH="target/wasm32v1-none/release/supply_chain.wasm"

# Optimize the contract
echo "⚡ Optimizing contract..."
stellar contract optimize --wasm $WASM_PATH

echo "✅ Build complete!"
echo "📄 Optimized WASM: ${WASM_PATH%.wasm}.optimized.wasm"
