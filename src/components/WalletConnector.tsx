import { useWallet } from "../hooks/useWallet";
import { truncateAddress } from "../utils/format";
import { Button } from "./Button";
import { Badge } from "./Badge";

export function WalletConnector() {
  const { connected, publicKey, connecting, error, network, networkMismatch, connect, disconnect } =
    useWallet();

  if (connected && publicKey) {
    const isMainnet = network === "public";
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-2">
          <Badge tone={isMainnet ? "warning" : "info"}>
            {isMainnet ? "Mainnet · real funds" : "Testnet"}
          </Badge>
          <span className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200">
            {truncateAddress(publicKey)}
          </span>
          <Button variant="ghost" onClick={disconnect}>
            Disconnect
          </Button>
        </div>
        {networkMismatch && (
          <span className="text-xs text-red-500">
            Wallet is on a different network than this app expects ({network}). Switch networks
            before signing.
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button onClick={connect} loading={connecting}>
        Connect Wallet
      </Button>
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}
