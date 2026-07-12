import { useCallback, useEffect, useMemo, useState } from "react";
import {
  StellarWalletsKit,
  WalletNetwork,
  allowAllModules,
  type ISupportedWallet,
} from "@creit.tech/stellar-wallets-kit";
import { STELLAR_NETWORK } from "../utils/constants";
import { getNetworkPassphrase } from "../utils/stellar";

const STORAGE_KEY = "tasco:selectedWalletId";

const network = STELLAR_NETWORK === "public" ? WalletNetwork.PUBLIC : WalletNetwork.TESTNET;

const kit = new StellarWalletsKit({
  network,
  selectedWalletId: localStorage.getItem(STORAGE_KEY) ?? undefined,
  modules: allowAllModules(),
});

interface WalletState {
  connected: boolean;
  publicKey: string | null;
  connecting: boolean;
  error: string | null;
  networkMismatch: boolean;
}

async function checkNetworkMismatch(): Promise<boolean> {
  const { networkPassphrase } = await kit.getNetwork();
  return networkPassphrase !== getNetworkPassphrase();
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    connected: false,
    publicKey: null,
    connecting: false,
    error: null,
    networkMismatch: false,
  });

  useEffect(() => {
    const storedWalletId = localStorage.getItem(STORAGE_KEY);
    if (!storedWalletId) return;

    kit.getAddress()
      .then(async ({ address }) => {
        const networkMismatch = await checkNetworkMismatch();
        setState((prev) => ({ ...prev, connected: true, publicKey: address, networkMismatch }));
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      });
  }, []);

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, connecting: true, error: null }));
    try {
      await kit.openModal({
        onWalletSelected: async (option: ISupportedWallet) => {
          kit.setWallet(option.id);
          localStorage.setItem(STORAGE_KEY, option.id);
          const { address } = await kit.getAddress();
          const networkMismatch = await checkNetworkMismatch();
          setState({ connected: true, publicKey: address, connecting: false, error: null, networkMismatch });
        },
      });
      // The modal can resolve without ever invoking onWalletSelected (e.g. the
      // user closes it without picking a wallet) — stop the spinner in that case.
      setState((prev) => (prev.connected ? prev : { ...prev, connecting: false }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        connecting: false,
        error: err instanceof Error ? err.message : "Failed to connect wallet.",
      }));
    }
  }, []);

  const disconnect = useCallback(async () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ connected: false, publicKey: null, connecting: false, error: null, networkMismatch: false });
  }, []);

  const signTransaction = useCallback(async (xdr: string): Promise<string> => {
    if (!state.publicKey) {
      throw new Error("Connect a wallet before signing a transaction.");
    }
    if (await checkNetworkMismatch()) {
      throw new Error(
        `Your wallet is connected to a different network than this app (expected ${STELLAR_NETWORK}). Switch networks in your wallet before signing.`,
      );
    }
    const { signedTxXdr } = await kit.signTransaction(xdr, {
      address: state.publicKey,
      networkPassphrase: getNetworkPassphrase(),
    });
    return signedTxXdr;
  }, [state.publicKey]);

  return useMemo(
    () => ({
      connected: state.connected,
      publicKey: state.publicKey,
      connecting: state.connecting,
      error: state.error,
      networkMismatch: state.networkMismatch,
      network: STELLAR_NETWORK,
      connect,
      disconnect,
      signTransaction,
    }),
    [state, connect, disconnect, signTransaction],
  );
}
