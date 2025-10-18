/// <reference types="vite/client" />

declare global {
  interface Window {
    Buffer: typeof import('buffer').Buffer;
  }
}

interface ImportMetaEnv {
  readonly VITE_STELLAR_NETWORK: string
  readonly VITE_STELLAR_RPC_URL: string
  readonly VITE_STELLAR_NETWORK_PASSPHRASE: string
  readonly VITE_CONTRACT_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
