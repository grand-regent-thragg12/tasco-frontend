import { Asset as StellarAsset, rpc } from "@stellar/stellar-sdk";
import type { Asset } from "../types";
import { NETWORK_PASSPHRASES, STELLAR_NETWORK } from "./constants";

// Placeholder issuers — override with VITE_USDC_ISSUER_TESTNET / VITE_USDC_ISSUER_PUBLIC
// for a real deployment. These are NOT guaranteed to be Circle's official USDC issuer.
const DEFAULT_USDC_ISSUERS: Record<string, string> = {
  testnet: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  public: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
};

const USDC_ISSUERS: Record<string, string> = {
  testnet: import.meta.env.VITE_USDC_ISSUER_TESTNET || DEFAULT_USDC_ISSUERS.testnet,
  public: import.meta.env.VITE_USDC_ISSUER_PUBLIC || DEFAULT_USDC_ISSUERS.public,
};

if (import.meta.env.DEV) {
  for (const [net, issuer] of Object.entries(USDC_ISSUERS)) {
    if (issuer === DEFAULT_USDC_ISSUERS[net]) {
      // eslint-disable-next-line no-console
      console.warn(
        `[tasco] Using a placeholder USDC issuer for ${net}. Set VITE_USDC_ISSUER_${net.toUpperCase()} before going to production.`,
      );
    }
  }
}

export function getNetworkPassphrase(network: string = STELLAR_NETWORK): string {
  const passphrase = NETWORK_PASSPHRASES[network];
  if (!passphrase) {
    throw new Error(`Unsupported Stellar network: ${network}`);
  }
  return passphrase;
}

export function getRpcUrl(network: string = STELLAR_NETWORK): string {
  return network === "public"
    ? "https://mainnet.sorobanrpc.com"
    : "https://soroban-testnet.stellar.org";
}

export function getServer(network: string = STELLAR_NETWORK): rpc.Server {
  return new rpc.Server(getRpcUrl(network), { allowHttp: false });
}

export function resolveAsset(asset: Asset, network: string = STELLAR_NETWORK): StellarAsset {
  if (asset === "XLM") return StellarAsset.native();
  const issuer = USDC_ISSUERS[network];
  if (!issuer) {
    throw new Error(`No USDC issuer configured for network: ${network}`);
  }
  return new StellarAsset("USDC", issuer);
}

export function stroopsToAmount(stroops: string | number): string {
  const value = typeof stroops === "string" ? BigInt(stroops) : BigInt(Math.trunc(stroops));
  return (Number(value) / 10_000_000).toString();
}

export function amountToStroops(amount: string | number): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  return BigInt(Math.round(value * 10_000_000)).toString();
}
