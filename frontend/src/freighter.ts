import * as freighterApi from "@stellar/freighter-api";

const SELECTED_WALLET_KEY = "selectedWallet";

export async function isConnected(): Promise<boolean> {
  try {
    return await freighterApi.isConnected();
  } catch (error) {
    console.error("Freighter not installed or not available:", error);
    return false;
  }
}

export async function isAllowed(): Promise<boolean> {
  try {
    return await freighterApi.isAllowed();
  } catch (error) {
    console.error("Error checking Freighter permission:", error);
    return false;
  }
}

export async function getPublicKey(): Promise<string | null> {
  const isConnectedValue = await isConnected();
  console.log("isConnected:", isConnectedValue);
  if (!isConnectedValue) {
    console.log("Freighter is not connected");
    return null;
  }
  
  const isAllowedValue = await isAllowed();
  console.log("isAllowed:", isAllowedValue);
  if (!isAllowedValue) {
    console.log("Freighter access not allowed - need to request access first");
    return null;
  }

  try {
    const result = await freighterApi.getAddress();
    console.log("Freighter getAddress result:", result);
    
    // Freighter API returns 'address' property, not 'publicKey'
    if (result && result.address) {
      console.log("Successfully got address:", result.address);
      localStorage.setItem(SELECTED_WALLET_KEY, result.address);
      return result.address;
    }
    
    console.log("No address in result");
    return null;
  } catch (error) {
    console.error("Error getting public key:", error);
    throw error;
  }
}

export async function requestAccess(): Promise<string | null> {
  try {
    // First check if Freighter is installed
    const connected = await isConnected();
    if (!connected) {
      throw new Error("Freighter wallet is not installed. Please install it from https://www.freighter.app/");
    }

    console.log("Requesting Freighter access...");
    const accessResult = await freighterApi.requestAccess();
    console.log("Request access result:", accessResult);
    
    return await getPublicKey();
  } catch (error) {
    console.error("Error requesting access:", error);
    throw error;
  }
}

export async function signTransaction(xdr: string, opts?: { network?: string; networkPassphrase?: string }): Promise<string> {
  const networkPassphrase = opts?.networkPassphrase || import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE;
  const { signedTxXdr } = await freighterApi.signTransaction(xdr, {
    network: opts?.network,
    networkPassphrase,
  });
  return signedTxXdr;
}

export function disconnect(): void {
  localStorage.removeItem(SELECTED_WALLET_KEY);
}

export function getStoredPublicKey(): string | null {
  return localStorage.getItem(SELECTED_WALLET_KEY);
}
