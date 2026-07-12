import { useState } from "react";
import type { Task } from "../types";
import { useEscrow, type EscrowAction } from "../hooks/useEscrow";
import { useWallet } from "../hooks/useWallet";
import { Button } from "./Button";
import { Badge } from "./Badge";

interface EscrowFlowProps {
  task: Task;
  action: EscrowAction;
  tipAmount?: string;
  onSuccess?: (hash: string) => void;
}

const ACTION_LABELS: Record<EscrowAction, string> = {
  deposit: "Fund Escrow",
  release: "Release Payment",
  withdraw: "Withdraw Earnings",
};

const STATE_LABELS: Record<string, string> = {
  building: "Building transaction…",
  awaiting_signature: "Waiting for wallet signature…",
  submitted: "Submitted, awaiting confirmation…",
  confirmed: "Confirmed on-chain",
  failed: "Transaction failed",
};

export function EscrowFlow({ task, action, tipAmount, onSuccess }: EscrowFlowProps) {
  const { connected } = useWallet();
  const { deposit, release, withdraw, state, txHash, error } = useEscrow();
  const [isRunning, setIsRunning] = useState(false);

  const runners: Record<EscrowAction, typeof deposit> = { deposit, release, withdraw };

  const handleClick = async () => {
    setIsRunning(true);
    try {
      const hash = await runners[action]({
        taskId: task.id,
        asset: task.asset,
        amount: task.amount,
        counterpartAddress: task.freelancerAddress,
        tipAmount,
      });
      onSuccess?.(hash);
    } catch {
      // Surfaced via `error` from useEscrow.
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <span className="font-medium text-slate-900 dark:text-slate-100">{ACTION_LABELS[action]}</span>
        {isRunning && <Badge tone="info">{STATE_LABELS[state]}</Badge>}
      </div>

      <Button onClick={handleClick} disabled={!connected} loading={isRunning} className="w-full">
        {connected ? ACTION_LABELS[action] : "Connect a wallet to continue"}
      </Button>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {txHash && state === "confirmed" && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transaction hash: <span className="font-mono">{txHash}</span>
        </p>
      )}
    </div>
  );
}
