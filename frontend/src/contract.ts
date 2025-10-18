import { Client } from "./contracts/supply-chain/dist";

const rpcUrl = import.meta.env.VITE_STELLAR_RPC_URL;
const contractId = import.meta.env.VITE_CONTRACT_ID;
const networkPassphrase = import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE;

if (!rpcUrl || !contractId || !networkPassphrase) {
  throw new Error(
    "Missing environment variables. Please check your .env file."
  );
}

export function getContractClient(publicKey?: string) {
  return new Client({
    publicKey,
    contractId,
    networkPassphrase,
    rpcUrl,
  });
}

export { rpcUrl, contractId, networkPassphrase };
