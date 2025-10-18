# Supply Chain Management dApp - Frontend# React + TypeScript + Vite



A React + TypeScript frontend application for the Supply Chain Management smart contract on Stellar blockchain.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.



## 🚀 FeaturesCurrently, two official plugins are available:



- ✅ **Freighter Wallet Integration** - Connect and interact with Stellar blockchain- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- ✅ **Entity Registration** - Register supply chain entities (Suppliers, Manufacturers, Distributors, Retailers, Inspectors)- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

- ✅ **Product Management** - Create and track products with batch numbers

- ✅ **Shipment Tracking** - Create and update shipments between entities## React Compiler

- ✅ **Real-time Dashboard** - Query and view entities, products, and shipments

- ✅ **Type-Safe Contract Bindings** - Auto-generated TypeScript bindingsThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).



## 🛠️ Tech Stack## Expanding the ESLint configuration



- **React 19** - UI libraryIf you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

- **TypeScript** - Type safety

- **Vite 7** - Build tool and dev server```js

- **@stellar/stellar-sdk** - Stellar blockchain SDKexport default defineConfig([

- **@stellar/freighter-api** - Freighter wallet integration  globalIgnores(['dist']),

- **Buffer** - Browser polyfill  {

    files: ['**/*.{ts,tsx}'],

## 📋 Prerequisites    extends: [

      // Other configs...

- Node.js 18+ and npm

- [Freighter Wallet](https://www.freighter.app/) browser extension      // Remove tseslint.configs.recommended and replace with this

- Stellar Testnet account with XLM      tseslint.configs.recommendedTypeChecked,

      // Alternatively, use this for stricter rules

## 🔧 Quick Start      tseslint.configs.strictTypeChecked,

      // Optionally, add this for stylistic rules

```bash      tseslint.configs.stylisticTypeChecked,

# Install dependencies

npm install      // Other configs...

    ],

# Start development server    languageOptions: {

npm run dev      parserOptions: {

        project: ['./tsconfig.node.json', './tsconfig.app.json'],

# Build for production        tsconfigRootDir: import.meta.dirname,

npm run build      },

      // other options...

# Preview production build    },

npm run preview  },

```])

```

The app will be available at `http://localhost:5173`

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

## 🌐 Environment Variables

```js

Configuration is stored in `.env`:// eslint.config.js

import reactX from 'eslint-plugin-react-x'

```envimport reactDom from 'eslint-plugin-react-dom'

VITE_STELLAR_NETWORK=testnet

VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.orgexport default defineConfig([

VITE_STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015  globalIgnores(['dist']),

VITE_CONTRACT_ID=CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S  {

```    files: ['**/*.{ts,tsx}'],

    extends: [

## 📁 Project Structure      // Other configs...

      // Enable lint rules for React

```      reactX.configs['recommended-typescript'],

frontend/      // Enable lint rules for React DOM

├── src/      reactDom.configs.recommended,

│   ├── components/              # React components    ],

│   │   ├── WalletConnect.tsx       # Wallet connection    languageOptions: {

│   │   ├── RegisterEntity.tsx      # Entity registration      parserOptions: {

│   │   ├── CreateProduct.tsx       # Product creation        project: ['./tsconfig.node.json', './tsconfig.app.json'],

│   │   ├── ShipmentManagement.tsx  # Shipment management        tsconfigRootDir: import.meta.dirname,

│   │   └── Dashboard.tsx           # Query interface      },

│   ├── contracts/               # Generated contract bindings      // other options...

│   │   └── supply-chain/dist/      # Compiled TypeScript bindings    },

│   ├── freighter.ts             # Freighter wallet helpers  },

│   ├── contract.ts              # Contract client setup])

│   ├── App.tsx                  # Main app component```

│   ├── App.css                  # Application styles
│   ├── main.tsx                 # Entry point
│   └── vite-env.d.ts            # Type declarations
├── .env                         # Environment config
├── vite.config.ts               # Vite configuration
└── package.json                 # Dependencies
```

## 🎯 Usage Guide

### 1. Connect Wallet

1. Click **"Connect Freighter Wallet"**
2. Approve the connection in Freighter extension
3. Your public key will be displayed

### 2. Register Entity

- Select entity type (Supplier, Manufacturer, Distributor, Retailer, Inspector)
- Enter entity name and location
- Sign and submit the transaction

### 3. Create Product

- Enter product name, batch number, and quantity
- Sign and submit the transaction
- **Note:** Only verified entities can create products

### 4. Manage Shipments

**Create Shipment:**
- Enter product ID, from/to entity addresses, and quantity

**Update Shipment:**
- Enter shipment ID, select status, and current location
- **Auto Escalation:** Delays > 24 hours trigger automatic escalation

### 5. Dashboard

Query blockchain data:
- **Entity:** Search by Stellar address
- **Product:** Search by product ID
- **Shipment:** Search by shipment ID

## 🔗 Contract Functions

### Entity Management
- `register_entity()` - Register new entity
- `get_entity()` - Query entity details

### Product Management  
- `create_product()` - Create new product
- `get_product()` - Query product details

### Shipment Management
- `create_shipment()` - Create new shipment
- `update_shipment()` - Update shipment status
- `get_shipment()` - Query shipment details

## 🐛 Troubleshooting

### Wallet Connection Issues
- Ensure Freighter is installed and enabled
- Switch to Stellar Testnet in Freighter settings
- Fund your account using Friendbot

### Transaction Failures
- Check you have sufficient XLM for fees
- Verify your entity is verified (for create operations)
- Ensure product/shipment IDs exist

### Build Issues
```bash
# Clear dependencies and rebuild
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## 🔄 Regenerating Contract Bindings

If the contract is redeployed:

```bash
# Generate new bindings from parent directory
cd ..
stellar contract bindings typescript \
  --network testnet \
  --contract-id NEW_CONTRACT_ID \
  --output-dir frontend/src/contracts/supply-chain

# Build the bindings
cd frontend/src/contracts/supply-chain
npm install && npm run build

# Update .env with new contract ID
# Restart dev server
cd ../../../..
npm run dev
```

## 📊 Contract Information

- **Network:** Stellar Testnet
- **Contract ID:** `CCVO3UM7LZPFSCRBXPQPTALJN52F5E3NHE2AAHXUR4TEBTJIHW2H5X3S`
- **RPC URL:** `https://soroban-testnet.stellar.org`

## 🎨 Architecture

The frontend follows a clean architecture:

1. **Wallet Layer** (`freighter.ts`) - Handles Freighter wallet integration
2. **Contract Layer** (`contract.ts`) - Manages contract client instantiation
3. **Component Layer** (`components/`) - UI components for each feature
4. **App Layer** (`App.tsx`) - Main application shell with routing

## 📝 Development Notes

- Hot Module Replacement (HMR) enabled
- TypeScript strict mode enabled
- ESLint configuration included
- Buffer polyfill configured for Stellar SDK compatibility
- Responsive design for mobile and desktop

## 🌟 Future Enhancements

- [ ] Multi-language support
- [ ] QR code generation for products
- [ ] Export data to CSV/PDF
- [ ] Push notifications for escalations
- [ ] Advanced filtering and search
- [ ] Shipment timeline visualization
- [ ] Dark mode theme

## 📄 License

Part of the Supply Chain Management smart contract system on Stellar.

## 🔗 Resources

- [Stellar Documentation](https://developers.stellar.org/)
- [Freighter Wallet](https://www.freighter.app/)
- [Soroban Smart Contracts](https://developers.stellar.org/docs/build/smart-contracts)

---

**Built with ❤️ on Stellar Blockchain**
