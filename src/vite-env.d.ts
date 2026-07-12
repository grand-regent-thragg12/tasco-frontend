/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STELLAR_NETWORK: "testnet" | "public";
  readonly VITE_BACKEND_URL: string;
  readonly VITE_CONTRACT_ADDRESS: string;
  readonly VITE_USDC_ISSUER_TESTNET?: string;
  readonly VITE_USDC_ISSUER_PUBLIC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
