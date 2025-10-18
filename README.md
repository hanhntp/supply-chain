# Supply Chain Management Smart Contract

A comprehensive supply chain management solution built on Stellar blockchain using Soroban smart contracts. This contract provides end-to-end traceability, quality verification, and fraud prevention for supply chain operations.

## 🌟 Features

### Core Functionality
- **Entity Management**: Register and verify suppliers, manufacturers, distributors, retailers
- **Product Tracking**: Create products with batch numbers and full traceability
- **Shipment Management**: Track shipments with real-time status updates and location checkpoints
- **Quality Control**: Perform quality checks with temperature, humidity, and inspector verification
- **Escalation System**: Automatic escalation for delayed shipments beyond 24 hours
- **Product Recall**: Admin-controlled product recall functionality
- **Complete History**: Full audit trail for every product

### Security Features
- Admin-controlled entity verification
- Authorization checks on all critical functions
- Only current holder can create shipments
- Automatic ownership transfer on delivery
- Fraud prevention through blockchain immutability

## 📦 Deployed Contract

**Network**: Stellar Testnet  
**Contract ID**: `CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S`  
**Explorer**: [View on Stellar Expert](https://stellar.expert/explorer/testnet/contract/CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S)

## 🚀 Quick Start

### Prerequisites
- Rust 1.70+
- Stellar CLI
- Node.js 18+ (for TypeScript bindings)

### Build the Contract

```bash
./scripts/build.sh
```

### Deploy to Testnet

```bash
./scripts/deploy-testnet.sh
```

### Initialize the Contract

```bash
./scripts/initialize.sh <YOUR_ADMIN_ADDRESS>
```

## 📚 API Documentation

See full API documentation in the contract code with 17 exported functions including:
- Entity management (register, verify, get)
- Product lifecycle (create, track, recall)
- Shipment tracking (create, update, query)
- Quality control (inspect, verify)
- Escalation management (create, resolve)

## 🧪 Testing

Run the comprehensive test suite:

```bash
cargo test
```

All 14 tests cover end-to-end supply chain scenarios.

## 📁 Project Structure

```
supply-chain/
├── contracts/supply-chain/
│   ├── src/
│   │   ├── lib.rs          # Main contract (631 lines)
│   │   └── test.rs         # Tests (683 lines)
│   └── Cargo.toml
├── scripts/
│   ├── build.sh
│   ├── deploy-testnet.sh
│   ├── deploy-mainnet.sh
│   ├── initialize.sh
│   └── deploy-all.sh
└── README.md
```

## 🌍 Real-World Applications

- **Wine Authentication**: Combat $3B fraudulent wine market
- **Agricultural Tracking**: Farm to table traceability
- **Pharmaceutical Safety**: Prevent counterfeit drugs
- **Manufacturing**: Component origin verification

## 🛠️ Development

```bash
# Run tests
cargo test

# Build contract
stellar contract build

# Deploy
./scripts/deploy-testnet.sh
```

## 📄 License

MIT License

---

**Built with ❤️ on Stellar**
